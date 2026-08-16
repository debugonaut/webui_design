let lenisInstance = null;

export function setLenis(instance) {
  lenisInstance = instance;
}

export function scrollToSection(target) {
  if (lenisInstance) {
    lenisInstance.scrollTo(target);
  } else {
    document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
  }
}

// Lock / unlock smooth scrolling (used while a Field Note overlay is open).
export function stopScroll() {
  lenisInstance?.stop();
}

export function startScroll() {
  lenisInstance?.start();
}

export function scrollToTop() {
  if (lenisInstance) {
    lenisInstance.scrollTo(0);
  } else {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}
