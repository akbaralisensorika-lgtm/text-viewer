// Authentication (Supabase Auth: email + password)
// Shows the login screen when signed out, the app when signed in.
// app.js provides onSignedIn() / onSignedOut() to load or clear user data.

const authSection = document.getElementById('authSection');
const appMain = document.getElementById('appMain');
const authForm = document.getElementById('authForm');
const authTitle = document.getElementById('authTitle');
const authTabs = document.getElementById('authTabs');
const nameGroup = document.getElementById('nameGroup');
const emailGroup = document.getElementById('emailGroup');
const passwordGroup = document.getElementById('passwordGroup');
const authName = document.getElementById('authName');
const authEmail = document.getElementById('authEmail');
const authPassword = document.getElementById('authPassword');
const authMessage = document.getElementById('authMessage');
const authSubmit = document.getElementById('authSubmit');
const forgotBtn = document.getElementById('forgotBtn');
const backToLoginBtn = document.getElementById('backToLoginBtn');
const userBar = document.getElementById('userBar');
const userName = document.getElementById('userName');
const logoutBtn = document.getElementById('logoutBtn');

// Where Supabase sends people back after clicking an email link
const REDIRECT_URL = window.location.origin + window.location.pathname;

// login | signup | reset (ask for email) | newpassword (after reset link)
let authMode = 'login';

const MODES = {
    login:       { title: 'Tizimga kirish',      submit: 'Kirish',               name: false, email: true,  password: true },
    signup:      { title: "Ro'yxatdan o'tish",   submit: "Ro'yxatdan o'tish",    name: true,  email: true,  password: true },
    reset:       { title: 'Parolni tiklash',     submit: 'Havola yuborish',      name: false, email: true,  password: false },
    newpassword: { title: 'Yangi parol',         submit: 'Parolni saqlash',      name: false, email: false, password: true }
};

function setAuthMode(mode) {
    authMode = mode;
    const m = MODES[mode];
    authTitle.textContent = m.title;
    authSubmit.textContent = m.submit;
    nameGroup.hidden = !m.name;
    emailGroup.hidden = !m.email;
    passwordGroup.hidden = !m.password;
    authEmail.required = m.email;
    authPassword.required = m.password;
    authPassword.autocomplete = mode === 'login' ? 'current-password' : 'new-password';
    // Tabs only make sense for login/signup
    authTabs.hidden = !(mode === 'login' || mode === 'signup');
    forgotBtn.hidden = mode !== 'login';
    backToLoginBtn.hidden = !(mode === 'reset');
    document.querySelectorAll('.auth-tab').forEach(t =>
        t.classList.toggle('active', t.dataset.mode === mode));
    setAuthMessage('');
}

function setAuthMessage(text, type = 'error') {
    authMessage.textContent = text;
    authMessage.className = 'auth-message ' + type;
}

// Translate the most common Supabase errors into Uzbek
function authErrorText(error) {
    const msg = (error && error.message) || '';
    if (/invalid login credentials/i.test(msg)) return "Email yoki parol noto'g'ri";
    if (/email not confirmed/i.test(msg)) return 'Email hali tasdiqlanmagan. Pochtangizdagi havolani bosing';
    if (/already registered|already exists/i.test(msg)) return "Bu email bilan allaqachon ro'yxatdan o'tilgan";
    if (/password should be at least/i.test(msg)) return "Parol kamida 6 ta belgidan iborat bo'lishi kerak";
    if (/rate limit|too many/i.test(msg)) return "Juda ko'p urinish. Birozdan keyin qayta urinib ko'ring";
    if (/valid email|invalid email/i.test(msg)) return "Email manzil noto'g'ri";
    return msg || 'Noma\'lum xatolik';
}

async function handleAuthSubmit(e) {
    e.preventDefault();
    const email = authEmail.value.trim();
    const password = authPassword.value;

    if (MODES[authMode].email && !email) return setAuthMessage('Email kiriting');
    if (MODES[authMode].password && password.length < 6) {
        return setAuthMessage("Parol kamida 6 ta belgidan iborat bo'lishi kerak");
    }

    authSubmit.disabled = true;
    setAuthMessage('');

    try {
        if (authMode === 'login') {
            const { error } = await supabase.auth.signInWithPassword({ email, password });
            if (error) throw error;
            // onAuthStateChange switches the screen

        } else if (authMode === 'signup') {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: { full_name: authName.value.trim() },
                    emailRedirectTo: REDIRECT_URL
                }
            });
            if (error) throw error;
            // Supabase hides "email taken" when confirmation is on: it returns a user with no identities
            if (data.user && data.user.identities && data.user.identities.length === 0) {
                throw new Error('already registered');
            }
            if (!data.session) {
                // Email confirmation is required before first login
                authForm.reset();
                setAuthMode('login');
                setAuthMessage(`${email} manziliga tasdiqlash xati yuborildi. Havolani bosing, so'ng shu yerdan kiring.`, 'success');
            }

        } else if (authMode === 'reset') {
            const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: REDIRECT_URL });
            if (error) throw error;
            setAuthMessage('Parolni tiklash havolasi emailingizga yuborildi.', 'success');

        } else if (authMode === 'newpassword') {
            const { data, error } = await supabase.auth.updateUser({ password });
            if (error) throw error;
            authForm.reset();
            setAuthMode('login'); // leave recovery mode so later auth events are handled normally
            showApp(true, data.user);
            if (currentUserId !== data.user.id) {
                currentUserId = data.user.id;
                onSignedIn(data.user);
            }
            showToast('Parol yangilandi', 'success');
        }
    } catch (error) {
        setAuthMessage(authErrorText(error));
    } finally {
        authSubmit.disabled = false;
    }
}

// Switch between the login screen and the app
function showApp(signedIn, user) {
    authSection.hidden = signedIn;
    appMain.hidden = !signedIn;
    userBar.hidden = !signedIn;
    if (signedIn && user) {
        const name = user.user_metadata && user.user_metadata.full_name;
        userName.textContent = name ? `${name} (${user.email})` : user.email;
    }
}

let currentUserId = null;

supabase.auth.onAuthStateChange((event, session) => {
    // Supabase recommends not awaiting other Supabase calls inside this callback,
    // so data loading is deferred with setTimeout.
    if (event === 'PASSWORD_RECOVERY') {
        showApp(false);
        setAuthMode('newpassword');
        return;
    }
    if (authMode === 'newpassword' && session) return; // still choosing a new password

    const user = session ? session.user : null;
    showApp(!!user, user);

    // Load data only when the signed-in user actually changes (not on token refresh)
    const newId = user ? user.id : null;
    if (newId === currentUserId) return;
    currentUserId = newId;
    if (user) {
        setTimeout(() => onSignedIn(user), 0);
    } else {
        setAuthMode('login');
        setTimeout(() => onSignedOut(), 0);
    }
});

// Event listeners
authForm.addEventListener('submit', handleAuthSubmit);
document.querySelectorAll('.auth-tab').forEach(tab =>
    tab.addEventListener('click', () => setAuthMode(tab.dataset.mode)));
forgotBtn.addEventListener('click', () => setAuthMode('reset'));
backToLoginBtn.addEventListener('click', () => setAuthMode('login'));
logoutBtn.addEventListener('click', async () => {
    await supabase.auth.signOut();
    showToast('Tizimdan chiqdingiz');
});

setAuthMode('login');
