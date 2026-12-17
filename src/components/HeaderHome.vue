<template>
  <header class="navbar">
    <div class="logo-container" @click="goHome">
      <div class="logo-wrapper">
        <img src="/book-logos.png" alt="Logo" class="brand-logo" />
      </div>
      <div class="brand-text">
        <span class="brand-name">Ebook Platform</span>
        <span class="brand-tag">Est. MMXXVI</span>
      </div>
    </div>

    <nav class="nav-links" :class="{ 'nav-active': isMenuOpen }">
      <span class="drawer-title">— Menu —</span>

      <router-link to="/home" @click="isMenuOpen = false">
        <span class="icon">⌂</span> Home
      </router-link>
      <router-link to="/my-certificates" @click="isMenuOpen = false">
        <span class="icon">❖</span> Certificates
      </router-link>
      <router-link to="/categories" @click="isMenuOpen = false">
        <span class="icon">☰</span> Category
      </router-link>
      <router-link to="/user/favorites" class="favorite-link" @click="isMenuOpen = false">
        <span class="icon fav-icon">♥</span> My Favorites
      </router-link>
      <router-link to="/profile" class="profile-link" @click="isMenuOpen = false">
        <span class="icon">♟</span> Profile
      </router-link>
      <router-link to="/auth" class="btn-logout" @click="handleLogout">
        <span class="icon">⎋</span> Logout
      </router-link>
    </nav>

    <div class="nav-spacer" aria-hidden="true"></div>

    <div
      class="hamburger"
      @click="isMenuOpen = !isMenuOpen"
      :class="{ toggle: isMenuOpen }"
      role="button"
      aria-label="Toggle menu"
    >
      <span></span>
      <span></span>
      <span></span>
    </div>
  </header>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const isMenuOpen = ref(false)

const goHome = () => {
  isMenuOpen.value = false
  router.push('/home')
}

const handleLogout = () => {
  localStorage.removeItem('user')
  localStorage.removeItem('adminToken')
  isMenuOpen.value = false
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Playfair+Display:wght@700;800&display=swap');

.navbar {
  --emerald-dark: #0b2015;
  --emerald: #133824;
  --cream: #faf3e0;
  --cream-soft: #f2e8cf;
  --gold: #d4af52;
  --gold-light: #f2d98d;
  --burgundy: #7a1f1f;

  position: sticky;
  top: 0;
  z-index: 1000;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 16px;
  min-height: 74px;
  padding: 10px clamp(18px, 3.5vw, 44px);
  box-sizing: border-box;
  font-family: 'Cinzel', 'Noto Serif Khmer', Georgia, serif;
  background: linear-gradient(180deg, #153e28 0%, #0b2116 100%);
  border-bottom: 1px solid rgba(242, 217, 141, 0.32);
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.28);
}

/* ================= BRAND ================= */
.logo-container {
  justify-self: start;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  white-space: nowrap;
}
.logo-wrapper {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  padding: 5px;
  background: var(--cream);
  border: 1.5px solid var(--gold);
  border-radius: 50%;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);
  transition: transform 0.25s ease, border-color 0.25s ease;
}
.logo-container:hover .logo-wrapper {
  transform: scale(1.04);
  border-color: var(--gold-light);
}
.brand-logo {
  height: 100%;
  width: 100%;
  object-fit: contain;
}
.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}
.brand-name {
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 20px;
  font-weight: 800;
  color: var(--gold-light);
}
.brand-tag {
  font-size: 9px;
  letter-spacing: 0.25em;
  text-transform: uppercase;
  color: #c7d6cc;
  margin-top: 2px;
}

/* ================= CENTER LINKS ================= */
.nav-links {
  justify-self: center;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 7px;
  background: rgba(0, 0, 0, 0.22);
  border: 1px solid rgba(242, 217, 141, 0.2);
  border-radius: 999px;
}
.drawer-title {
  display: none;
}

.nav-links a {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 14px;
  text-decoration: none;
  white-space: nowrap;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--cream-soft);
  border-radius: 999px;
  transition: background-color 0.2s ease, color 0.2s ease, transform 0.15s ease;
}
.nav-links a .icon {
  font-size: 14px;
  color: var(--gold-light);
  line-height: 1;
}
.nav-links a:hover {
  color: #ffffff;
  background: rgba(242, 217, 141, 0.12);
}

.nav-links a.router-link-active {
  color: #102619;
  background: linear-gradient(180deg, #f3dc94 0%, #d4af52 100%);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.28);
}
.nav-links a.router-link-active .icon {
  color: #102619;
}

.favorite-link .fav-icon {
  color: #f27b7b;
}
.favorite-link.router-link-active .fav-icon {
  color: var(--burgundy);
}

.nav-links a.btn-logout {
  margin-left: 6px;
  color: #ffd8d1;
  background: rgba(122, 31, 31, 0.55);
  border: 1px solid rgba(255, 165, 155, 0.32);
}
.nav-links a.btn-logout .icon {
  color: #ffb2a6;
}
.nav-links a.btn-logout:hover {
  color: #ffffff;
  background: rgba(165, 38, 38, 0.85);
}

.nav-spacer {
  justify-self: end;
}

/* ================= HAMBURGER ================= */
.hamburger {
  justify-self: end;
  position: relative;
  z-index: 3;
  display: none;
  flex-direction: column;
  justify-content: space-between;
  width: 28px;
  height: 20px;
  cursor: pointer;
}
.hamburger span {
  display: block;
  width: 100%;
  height: 2.5px;
  background: var(--gold-light);
  border-radius: 3px;
  transition: transform 0.25s ease, opacity 0.25s ease;
}
.hamburger.toggle span {
  background: var(--emerald);
}
.hamburger.toggle span:nth-child(1) {
  transform: translateY(8.75px) rotate(45deg);
}
.hamburger.toggle span:nth-child(2) {
  opacity: 0;
}
.hamburger.toggle span:nth-child(3) {
  transform: translateY(-8.75px) rotate(-45deg);
}

/* ================= TABLET & MOBILE ================= */
@media (max-width: 1024px) {
  .navbar {
    display: flex;
    justify-content: space-between;
    padding: 10px 18px;
  }
  .nav-spacer {
    display: none;
  }
  .brand-name {
    font-size: 18px;
  }
  .brand-tag {
    display: none;
  }
  .logo-wrapper {
    width: 42px;
    height: 42px;
  }

  .hamburger {
    display: flex;
  }

  .nav-links {
    position: fixed;
    top: 0;
    right: -100%;
    z-index: 2;
    width: 78%;
    max-width: 300px;
    height: 100vh;
    padding: 76px 20px 28px;
    flex-direction: column;
    justify-content: flex-start;
    align-items: stretch;
    gap: 8px;
    background: var(--cream);
    border: 0;
    border-left: 3px solid var(--gold);
    border-radius: 0;
    box-shadow: -12px 0 28px rgba(0, 0, 0, 0.35);
    transition: right 0.3s ease;
  }
  .nav-links.nav-active {
    right: 0;
  }

  .drawer-title {
    display: block;
    margin-bottom: 8px;
    text-align: center;
    font-size: 12px;
    letter-spacing: 0.24em;
    text-transform: uppercase;
    color: var(--emerald);
  }

  .nav-links a {
    padding: 12px 14px;
    color: var(--emerald-dark);
    background: #ffffff;
    border: 1px solid rgba(19, 56, 36, 0.16);
    border-radius: 10px;
  }
  .nav-links a .icon {
    color: var(--emerald);
  }
  .nav-links a:hover {
    color: var(--emerald-dark);
    background: #f3e4b3;
  }

  .nav-links a.router-link-active {
    color: var(--gold-light);
    background: linear-gradient(180deg, #19472e 0%, #0e291b 100%);
    box-shadow: 0 3px 8px rgba(14, 41, 27, 0.25);
  }
  .nav-links a.router-link-active .icon {
    color: var(--gold-light);
  }

  .nav-links a.btn-logout {
    margin: 10px 0 0;
    color: var(--burgundy);
    background: rgba(122, 31, 31, 0.08);
    border: 1.5px solid rgba(122, 31, 31, 0.4);
  }
  .nav-links a.btn-logout .icon {
    color: var(--burgundy);
  }
  .nav-links a.btn-logout:hover {
    color: #ffffff;
    background: var(--burgundy);
  }
}
</style>