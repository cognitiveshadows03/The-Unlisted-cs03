(function () {
  "use strict";

  var root = document.documentElement;
  if (root) root.classList.add("js");

  var prefersReducedMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function runLoader() {
    var loader = document.getElementById("loader");
    var body = document.body;
    if (!loader || !body) return;

    body.classList.add("body--booting");

    function setPhase(phase) {
      loader.setAttribute("data-phase", phase);
    }
    function setActive(step) {
      loader.setAttribute("data-active", String(step));
    }

    function revealContent() {
      body.classList.remove("body--booting");
      body.classList.add("body--revealed");
    }

    function hideLoader() {
      setPhase("hidden");
      window.setTimeout(function () {
        if (loader && loader.parentNode) loader.parentNode.removeChild(loader);
      }, 100);
    }

    function startBoot() {
      if (prefersReducedMotion) {
        revealContent();
        hideLoader();
        return;
      }

      var stepDelay = 350;
      var startDelay = 200;
      for (var i = 1; i <= 4; i++) {
        (function (step) {
          window.setTimeout(function () { setActive(step); }, startDelay + (step - 1) * stepDelay);
        })(i);
      }
      window.setTimeout(function () { setPhase("loaded"); }, 1600);

      window.setTimeout(function () {
        setPhase("fading");
        revealContent();
      }, 2100);

      window.setTimeout(function () { hideLoader(); }, 2700);
    }


    var started = false;
    function startOnce() {
      if (started) return;
      started = true;
      startBoot();
    }
    if (document.readyState === "complete") {
      startOnce();
    } else {
      window.addEventListener("load", startOnce, { once: true });
    }

    window.setTimeout(startOnce, 4000);
  }

  try {
    var yearEls = document.querySelectorAll("[data-year]");
    var currentYear = String(new Date().getFullYear());
    yearEls.forEach(function (el) {
      if (el.textContent !== currentYear) el.textContent = currentYear;
    });
  } catch (e) {

  }


  var backToTop = document.querySelector(".back-to-top");
  if (backToTop) {
    backToTop.addEventListener("click", function (e) {
      var target = document.getElementById("top");
      if (!target) return;

      window.setTimeout(function () {
        target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      }, 0);
    });
  }

  var revealEls = document.querySelectorAll(".scroll-reveal[data-reveal-state]");

  var prefersReducedMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function revealNow(el) {
    el.setAttribute("data-reveal-state", "visible");
  }

  if (prefersReducedMotion || !("IntersectionObserver" in window) || revealEls.length === 0) {
  
    revealEls.forEach(revealNow);
  } else {
    var io = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        revealNow(el);
        observer.unobserve(el);  
      });
    }, {

      rootMargin: "0px 0px -12% 0px",
      threshold: 0.08
    });

    revealEls.forEach(function (el) { io.observe(el); });


    function revealScrolledPast() {
      var scrollY = window.scrollY || window.pageYOffset || 0;
      revealEls.forEach(function (el) {
        if (el.getAttribute("data-reveal-state") === "visible") return;
        var top = el.getBoundingClientRect().top + scrollY;
        if (top + el.offsetHeight < scrollY) {
          revealNow(el);
        }
      });
    }

    revealScrolledPast();

    var revealTicking = false;
    function revealOnScroll() {
      if (revealTicking) return;
      revealTicking = true;
      window.requestAnimationFrame(function () {
        revealScrolledPast();
        revealTicking = false;
      });
    }
    window.addEventListener("scroll", revealOnScroll, { passive: true });
  }


  var navLinks = document.querySelectorAll(".archive-nav a[href^='#']");
  navLinks.forEach(function (link) {
    link.addEventListener("click", function (e) {
      var id = link.getAttribute("href").slice(1);
      var target = document.getElementById(id);
      if (!target) return;

      window.setTimeout(function () {
        target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      }, 360);
    });
  });


  var chapterLinks = document.querySelectorAll(".chapter-nav__list a[data-target]");
  if (chapterLinks.length) {
    var sections = [];
    chapterLinks.forEach(function (link) {
      var id = link.getAttribute("data-target");
      var el = document.getElementById(id);
      if (el) sections.push({ link: link, el: el, id: id });
    });

    function setActive(id) {
      chapterLinks.forEach(function (l) {
        if (l.getAttribute("data-target") === id) {
          l.setAttribute("aria-current", "location");
        } else {
          l.removeAttribute("aria-current");
        }
      });
    }

    function updateActive() {

      var target = (window.scrollY || 0) + window.innerHeight * 0.3;

      var docHeight = document.documentElement.scrollHeight;
      var viewportHeight = window.innerHeight;
      if ((window.scrollY || 0) + viewportHeight >= docHeight - 120) {
        if (sections.length) setActive(sections[sections.length - 1].id);
        return;
      }

      if ((window.scrollY || 0) <= 80) {
        if (sections.length) setActive(sections[0].id);
        return;
      }

      var current = null;
      sections.forEach(function (s) {
        var top = s.el.offsetTop;
        var bottom = top + s.el.offsetHeight;
        if (target >= top && target < bottom) {
          current = s;
        }
      });
      if (current) setActive(current.id);
    }


    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        updateActive();
        ticking = false;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    updateActive();
  }


  runLoader();

})();
