import React, { useState, useEffect } from 'react'
import styles from './ThemeToggle.module.css'

export default function ThemeToggle() {
  const [dark, setDark] = useState(
    () => localStorage.getItem('darkMode') === 'true'
  )

  useEffect(() => {
    if (dark) {
      document.body.classList.add('dark-mode')
    } else {
      document.body.classList.remove('dark-mode')
    }
    localStorage.setItem('darkMode', JSON.stringify(dark))
  }, [dark])

  return (
    <button
      className={styles.toggleBtn}
      style={{
        background: dark
          ? 'linear-gradient(45deg, #ff8a00, #ff69b4)'
          : 'linear-gradient(45deg, #333, #555)'
      }}
      title="Cambiar modo"
      onClick={() => setDark(d => !d)}
    >
      <i className={`fas ${dark ? 'fa-sun' : 'fa-moon'}`} />
    </button>
  )
}
