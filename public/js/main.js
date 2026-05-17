// Main JavaScript for SkillzUp
// Header scroll effect
window.addEventListener('scroll', () => {
  const header = document.querySelector('.main-header');
  if (header && window.scrollY > 50) {
    header.classList.add('scrolled');
  } else if (header) {
    header.classList.remove('scrolled');
  }
});

// Add fade-in animation to elements
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('fade-in');
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

// Observe course cards and category cards
document.querySelectorAll('.course-card, .category-card').forEach(el => {
  observer.observe(el);
});

// Mobile navigation active state
const setActiveNavItem = () => {
  const currentPath = window.location.pathname;
  document.querySelectorAll('.mobile-nav-item').forEach(item => {
    const href = item.getAttribute('href');
    if (href === currentPath) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });
};

setActiveNavItem();

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (href !== '#') {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    }
  });
});

// Lazy loading images
if ('loading' in HTMLImageElement.prototype) {
  const images = document.querySelectorAll('img[loading="lazy"]');
  images.forEach(img => {
    img.setAttribute('loading', 'lazy');
  });
}

// Add CSRF token to all forms if needed
const csrfToken = document.querySelector('meta[name="csrf-token"]');
if (csrfToken) {
  document.querySelectorAll('form').forEach(form => {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = '_csrf';
    input.value = csrfToken.content;
    form.appendChild(input);
  });
}

// Console log for development
if (process.env.NODE_ENV === 'development') {
  console.log('Educational Tech App loaded in development mode');
}
// Toast notification helper
function showToast(message, type = "info") {
  const toast = document.createElement("div")
  toast.className = `fixed bottom-20 left-1/2 -translate-x-1/2 px-6 py-3 rounded-lg shadow-lg z-50 transition-all transform translate-y-4 opacity-0 ${
    type === "success"
      ? "bg-green-500 text-white"
      : type === "error"
        ? "bg-red-500 text-white"
        : "bg-gray-800 text-white"
  }`
  toast.textContent = message
  document.body.appendChild(toast)

  // Animate in
  setTimeout(() => {
    toast.classList.remove("translate-y-4", "opacity-0")
  }, 10)

  // Animate out and remove
  setTimeout(() => {
    toast.classList.add("translate-y-4", "opacity-0")
    setTimeout(() => toast.remove(), 300)
  }, 3000)
}

// Fetch helper with error handling
async function fetchAPI(url, options = {}) {
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    })
    return await res.json()
  } catch (error) {
    console.error("API Error:", error)
    return { success: false, message: "Network error. Please try again." }
  }
}

// Debounce helper for search
function debounce(func, wait) {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

// Format price with Indian currency format
function formatPrice(price) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
  }).format(price)
}

// Confirm dialog helper
function confirmAction(message) {
  return new Promise((resolve) => {
    const result = window.confirm(message)
    resolve(result)
  })
}

// Image preview helper
function previewImage(input, previewId) {
  const preview = document.getElementById(previewId)
  if (input.files && input.files[0]) {
    const reader = new FileReader()
    reader.onload = (e) => {
      preview.src = e.target.result
      preview.classList.remove("hidden")
    }
    reader.readAsDataURL(input.files[0])
  }
}

// Initialize on DOM ready
document.addEventListener("DOMContentLoaded", () => {
  // Add smooth scrolling
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault()
      const target = document.querySelector(this.getAttribute("href"))
      if (target) {
        target.scrollIntoView({ behavior: "smooth" })
      }
    })
  })

  // Add active state to navigation
  const currentPath = window.location.pathname
  document.querySelectorAll("nav a").forEach((link) => {
    if (link.getAttribute("href") === currentPath) {
      link.classList.add("text-primary")
    }
  })
})
