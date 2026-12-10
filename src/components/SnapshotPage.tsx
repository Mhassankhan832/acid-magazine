import { useRouter } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import Swiper from "swiper";
import { Navigation } from "swiper/modules";

import { prepareRemoteMarkup } from "@/lib/snapshot-html";
import { searchStories } from "@/lib/story-search.functions";

// The homepage intro (logo drawn letter by letter) plays only on the first page a visitor opens.
let introPlayed = false;

const BODY_CLASSES = [
  "has-scrolled",
  "has-menu-sticky",
  "has-scrolled-up",
  "has-scrolled-down",
  "has-story-overview-openend",
  "has-story-overview-opening",
];

/**
 * Renders one page captured from the magazine snapshots and re-creates the behaviour
 * the original theme script added to it (sticky header, Stories panel, accordions, audio, video).
 */
export function SnapshotPage({ html }: { html: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const body = document.body;
    const cleanups: Array<() => void> = [];
    const listen = <K extends keyof DocumentEventMap>(
      target: Document | Window,
      type: K,
      handler: (event: DocumentEventMap[K]) => void,
      options?: AddEventListenerOptions,
    ) => {
      target.addEventListener(type, handler as EventListener, options);
      cleanups.push(() => target.removeEventListener(type, handler as EventListener));
    };

    // Page colours, as the theme set them from the container's data attributes.
    const container = root.querySelector<HTMLElement>('[data-barba="container"]');
    if (container) {
      body.style.setProperty("--text-color", container.dataset["bodyTextColor"] ?? "#000000");
      body.style.setProperty("--text-color-rgb", container.dataset["bodyTextRgb"] ?? "0,0,0");
      body.style.setProperty(
        "--background-color",
        container.dataset["bodyBackgroundColor"] ?? "#F9F9F7",
      );
      body.setAttribute("data-ux-style", container.dataset["uxStylePlaceholder"] ?? "default");
    }

    // Homepage intro: reveal the logo shapes one by one, then fade the white cover away.
    const intro = root.querySelector<HTMLElement>("[data-home-intro]");
    if (intro) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (introPlayed || reduce) {
        intro.remove();
      } else {
        introPlayed = true;
        const shapes = Array.from(intro.querySelectorAll<SVGElement>("path, g"));
        const timers = shapes.map((shape, i) =>
          window.setTimeout(() => {
            shape.style.opacity = "1";
            shape.style.visibility = "visible";
          }, i * 100),
        );
        const fadeAt = shapes.length * 100 + 300;
        timers.push(
          window.setTimeout(() => {
            intro.style.transition = "opacity 1s linear";
            intro.style.opacity = "0";
          }, fadeAt),
          window.setTimeout(() => intro.remove(), fadeAt + 1000),
        );
        cleanups.push(() => timers.forEach((t) => window.clearTimeout(t)));
      }
    }

    // Essay intro animation.
    const reveal = window.setTimeout(() => {
      root.querySelectorAll(".essay-header--animating").forEach((el) =>
        el.classList.remove("essay-header--animating"),
      );
      root.querySelectorAll(".essay-content--animating").forEach((el) =>
        el.classList.remove("essay-content--animating"),
      );
    }, 100);
    cleanups.push(() => window.clearTimeout(reveal));

    // Header that hides on load and returns once the reader scrolls past 80px.
    let prevScroll = window.scrollY;
    const header = root.querySelector(".c-header-bar");
    const stick = () => {
      body.classList.add("has-scrolled", "has-menu-sticky");
      const up = prevScroll > window.scrollY;
      body.classList.toggle("has-scrolled-up", up);
      body.classList.toggle("has-scrolled-down", !up);
    };
    const unStick = () => body.classList.remove("has-scrolled", "has-menu-sticky");
    const checkScroll = () => {
      if (!header?.hasAttribute("data-show-on-scroll")) return;
      if (window.scrollY > 80) stick();
      else unStick();
      prevScroll = window.scrollY;
    };
    let scrollTimer = 0;
    listen(window, "scroll", () => {
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(checkScroll, 100);
    });
    checkScroll();

    // Homepage feature sections: replicate the live theme's MFeature
    // behaviour (live home.js). Three parts, all vanilla here:
    //  1. ResizeObserver sets --offsetHeight = section height / 2 (feeds the
    //     first-module heading's sticky top) and toggles
    //     m-feature--viewport-smaller when the section is taller than the
    //     viewport (switches the heading/description sticky tops to the
    //     50vh-based values).
    //  2. Scroll-linked fade of the description (the live theme's GSAP
    //     ScrollTrigger scrub, autoAlpha -> 0): as the section leaves, the
    //     description fades out, so the pinned heading and the rising
    //     description merge without their texts ever colliding. Without
    //     this the two sticky texts garble each other when the section's
    //     bottom edge passes (seen at desktop 1440 in the feature section).
    const featureFades: Array<() => void> = [];
    root.querySelectorAll<HTMLElement>("[data-m-feature]").forEach((section) => {
      const description = section.querySelector<HTMLElement>("[data-description]");
      const isFirst = section.closest(".u-homepage-module:first-child") !== null;
      let height = section.offsetHeight;
      const updateFade = () => {
        if (!description) return;
        const vh = window.innerHeight;
        const sectionBottom = section.getBoundingClientRect().bottom + window.scrollY;
        let start = sectionBottom - vh;
        if (height < vh && isFirst) start += 1.5 * height * (1 - height / vh);
        const range = height < vh ? height / 2 - 60 : vh / 2 - 60;
        // The last section's fade range can run past the bottom of the page
        // (short footer), so its description would stall part-faded (it
        // stopped at ~0.73 on the aurora section). Clamp the fade's end to
        // the maximum scroll position so the merge always completes; other
        // sections are unaffected (their range ends well before max scroll).
        const docEl = document.scrollingElement;
        const maxScroll = docEl ? docEl.scrollHeight - vh : Infinity;
        const end = Math.min(start + range, maxScroll);
        let progress = 0;
        if (range > 0 && end > start) {
          progress = Math.min(1, Math.max(0, (window.scrollY - start) / (end - start)));
        } else if (range > 0 && start >= maxScroll) {
          progress = 1;
        }
        const opacity = 1 - progress;
        description.style.opacity = String(opacity);
        description.style.visibility = opacity <= 0 ? "hidden" : "visible";
      };
      const applyOffset = () => {
        height = section.offsetHeight;
        section.style.setProperty("--offsetHeight", `${height / 2}px`);
        section.classList.toggle("m-feature--viewport-smaller", height > window.innerHeight);
        updateFade();
      };
      applyOffset();
      const ro = new ResizeObserver(applyOffset);
      ro.observe(section);
      cleanups.push(() => ro.disconnect());
      featureFades.push(updateFade);
    });
    const updateFeatureFades = () => featureFades.forEach((fn) => fn());
    let fadeRaf = 0;
    listen(
      window,
      "scroll",
      () => {
        if (fadeRaf) return;
        fadeRaf = requestAnimationFrame(() => {
          fadeRaf = 0;
          updateFeatureFades();
        });
      },
      { passive: true },
    );
    listen(window, "resize", updateFeatureFades);
    updateFeatureFades();

    // Stories / Menu panel with the magazine's live story search.
    const overview = root.querySelector<HTMLElement>("[data-c-story-overview]");
    const form = overview?.querySelector<HTMLFormElement>("form") ?? null;
    const searchInput = overview?.querySelector<HTMLInputElement>('input[name="q"]') ?? null;
    const storiesEl = overview?.querySelector<HTMLElement>("[data-c-story-overview-stories]");
    const mobile = window.matchMedia("(max-width:991px)");
    let overviewOpen = false;
    let searchRun = 0;

    const setPlaceholder = () => {
      if (!searchInput) return;
      const text = mobile.matches
        ? searchInput.dataset["placeholderMobile"]
        : searchInput.dataset["placeholderDesktop"];
      if (text) searchInput.placeholder = text;
    };
    setPlaceholder();
    mobile.addEventListener("change", setPlaceholder);
    cleanups.push(() => mobile.removeEventListener("change", setPlaceholder));

    const search = async () => {
      if (!overview || !form || !storiesEl) return;
      const run = ++searchRun;
      overview.classList.add("is-loading");
      const fields: Array<[string, string]> = [];
      new FormData(form).forEach((value, key) => {
        if (typeof value === "string") fields.push([key, value]);
      });
      try {
        const result = await searchStories({ data: { fields } });
        if (run !== searchRun) return;
        storiesEl.innerHTML = result.ok
          ? prepareRemoteMarkup(result.html)
          : '<p class="c-story-overview__error">Stories could not be loaded. Please try again.</p>';
      } catch {
        if (run === searchRun)
          storiesEl.innerHTML =
            '<p class="c-story-overview__error">Stories could not be loaded. Please try again.</p>';
      } finally {
        if (run === searchRun) {
          overview.classList.remove("is-loading");
          overview.classList.toggle("is-searching", Boolean(searchInput?.value));
        }
      }
    };

    const setTriggerText = () => {
      root.querySelectorAll<HTMLElement>("[data-toggle-stories]").forEach((el) => {
        const { originalText, toggleText } = el.dataset;
        if (originalText && toggleText) el.textContent = overviewOpen ? toggleText : originalText;
      });
    };

    let searched = false;
    const openOverview = (forceSearch = false) => {
      if (!overview) return;
      overview.scrollTop = 0;
      overview.classList.add("is-active", "is-open");
      stick();
      body.classList.add("has-story-overview-openend", "has-story-overview-opening");
      document.documentElement.style.overflow = "hidden";
      overviewOpen = true;
      setTriggerText();
      if (!searched || forceSearch) void search();
      searched = true;
      overview.focus();
    };
    const closeOverview = () => {
      if (!overview) return;
      overview.classList.remove("is-active");
      body.classList.remove("has-story-overview-openend");
      document.documentElement.style.overflow = "";
      overviewOpen = false;
      setTriggerText();
      checkScroll();
      window.setTimeout(() => {
        if (!overviewOpen) {
          overview.classList.remove("is-open");
          body.classList.remove("has-story-overview-opening");
        }
      }, 900);
    };

    if (form) {
      const onSubmit = (event: Event) => {
        event.preventDefault();
        if (mobile.matches) searchInput?.blur();
        void search();
      };
      const onChange = (event: Event) => {
        if (event.target !== searchInput) void search();
      };
      let typing = 0;
      const onKeyup = () => {
        window.clearTimeout(typing);
        typing = window.setTimeout(() => void search(), 400);
      };
      form.addEventListener("submit", onSubmit);
      form.addEventListener("change", onChange);
      searchInput?.addEventListener("input", onKeyup);
      cleanups.push(() => {
        form.removeEventListener("submit", onSubmit);
        form.removeEventListener("change", onChange);
        searchInput?.removeEventListener("input", onKeyup);
      });
    }

    // Selected Stories groups: HOVER-ONLY activation (fix3, 2026-12-10).
    // The live site shows NO auto-selected story on load: every card is
    // crisp at full opacity and the left panel shows only the group labels
    // (Read: / Listen: / Watch:). The theme CSS only fades cards
    // (.has-active .c-selected-story-card {opacity:.1}) and only reveals
    // the big title + standfirst (.group-has-active ...) while a group is
    // active, so the default state is simply "never active". The old code
    // called activate(0) on mount, which is why the first card's siblings
    // rendered faded/blurry and its text sat in the left panel.
    // Hovering a card activates it (that card bright, siblings grey, its
    // title + standfirst under its group label); leaving the card (or the
    // group) deactivates everything back to labels-only. focusin/focusout
    // mirror this for keyboard users.
    root.querySelectorAll("[data-m-selected-stories-group]").forEach((group) => {
      const cards = Array.from(
        group.querySelectorAll<HTMLElement>("[data-selected-story-card]"),
      );
      if (!cards.length) return;
      const activate = (index: number) => {
        group.classList.add("has-active", "group-has-active");
        cards.forEach((card, i) => card.classList.toggle("is-active", i === index));
        group
          .querySelectorAll("[data-group-meta]")
          .forEach((el, i) => el.classList.toggle("is-active", i === index));
        group
          .querySelectorAll("[data-group-standfirst]")
          .forEach((el, i) => el.classList.toggle("is-active", i === index));
      };
      const deactivate = () => {
        group.classList.remove("has-active", "group-has-active");
        cards.forEach((card) => card.classList.remove("is-active"));
        group
          .querySelectorAll("[data-group-meta]")
          .forEach((el) => el.classList.remove("is-active"));
        group
          .querySelectorAll("[data-group-standfirst]")
          .forEach((el) => el.classList.remove("is-active"));
      };
      cards.forEach((card, i) => {
        const onEnter = () => activate(i);
        const onLeave = () => deactivate();
        const onFocusOut = (e: FocusEvent) => {
          if (!group.contains(e.relatedTarget as Node | null)) deactivate();
        };
        card.addEventListener("mouseenter", onEnter);
        card.addEventListener("mouseleave", onLeave);
        card.addEventListener("focusin", onEnter);
        card.addEventListener("focusout", onFocusOut);
        cleanups.push(() => {
          card.removeEventListener("mouseenter", onEnter);
          card.removeEventListener("mouseleave", onLeave);
          card.removeEventListener("focusin", onEnter);
          card.removeEventListener("focusout", onFocusOut);
        });
      });
      const onGroupLeave = () => deactivate();
      group.addEventListener("mouseleave", onGroupLeave);
      cleanups.push(() => group.removeEventListener("mouseleave", onGroupLeave));
    });

    // Related Stories carousels: the snapshots carry Swiper markup
    // (swiper-container / swiper-wrapper / swiper-slide) but the original
    // theme's Swiper init was never re-implemented here, so every slide
    // stayed 100% wide at opacity .3 — one giant faded card. Initialise
    // Swiper the way the live site does: several portrait cards visible at
    // once, titles/authors/dates readable, arrows working. The theme CSS
    // already ships Swiper's styles, so no Swiper CSS is imported.
    const carouselReduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.querySelectorAll<HTMLElement>("[data-c-related-story-carousel]").forEach((section) => {
      const container = section.querySelector<HTMLElement>("[data-swiper-container]");
      if (!container) return;
      const prevEl = section.querySelector<HTMLElement>("[data-swiper-prev]") ?? undefined;
      const nextEl = section.querySelector<HTMLElement>("[data-swiper-next]") ?? undefined;
      const swiper = new Swiper(container, {
        modules: [Navigation],
        slidesPerView: 1.15,
        spaceBetween: 14,
        slidesPerGroup: 1,
        speed: carouselReduceMotion ? 0 : 600,
        navigation: { prevEl, nextEl },
        observer: true,
        observeParents: true,
        breakpoints: {
          576: { slidesPerView: 1.8, spaceBetween: 14 },
          768: { slidesPerView: 2.4, spaceBetween: 16 },
          992: { slidesPerView: 3.2, spaceBetween: 16 },
          1200: { slidesPerView: 4, spaceBetween: 16 },
          1440: { slidesPerView: 4.4, spaceBetween: 16 },
        },
      });
      cleanups.push(() => swiper.destroy(true, true));
      const prevArea = section.querySelector<HTMLElement>("[data-swiper-prev-area]");
      const nextArea = section.querySelector<HTMLElement>("[data-swiper-next-area]");
      const onPrevArea = () => swiper.slidePrev();
      const onNextArea = () => swiper.slideNext();
      prevArea?.addEventListener("click", onPrevArea);
      nextArea?.addEventListener("click", onNextArea);
      cleanups.push(() => {
        prevArea?.removeEventListener("click", onPrevArea);
        nextArea?.removeEventListener("click", onNextArea);
      });
    });

    root.querySelectorAll<HTMLButtonElement>("[data-load-more-cats]").forEach((button) => {
      const onClick = () => {
        button.style.display = "none";
        Array.from(button.parentElement?.children ?? []).forEach((el) => {
          if (el !== button && el instanceof HTMLElement) el.style.display = "inline-flex";
        });
      };
      button.addEventListener("click", onClick);
      cleanups.push(() => button.removeEventListener("click", onClick));
    });

    // Contributor bios and stockist lists open by animating their height.
    const setOpen = (panel: HTMLElement, open: boolean) => {
      panel.style.transition = "height .5s ease, opacity .5s ease";
      if (open) {
        panel.style.height = `${panel.scrollHeight}px`;
        const done = () => {
          panel.style.height = "auto";
          panel.removeEventListener("transitionend", done);
        };
        panel.addEventListener("transitionend", done);
      } else {
        panel.style.height = `${panel.scrollHeight}px`;
        requestAnimationFrame(() => {
          panel.style.height = "0px";
        });
      }
    };

    // Shared audio for "Listen to this story".
    let audio: HTMLAudioElement | null = null;
    let playingButton: HTMLElement | null = null;
    const setPlaying = (button: HTMLElement | null, playing: boolean) => {
      if (!button) return;
      const holder = button.closest<HTMLElement>("[data-audio-element]") ?? button;
      holder.classList.toggle("is-playing", playing);
      button.classList.toggle("is-playing", playing);
      button.setAttribute("aria-label", playing ? "Pause" : "Play");
    };
    cleanups.push(() => audio?.pause());

    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const category = target.closest<HTMLElement>("[data-story-overview]");
      if (category && overview) {
        event.preventDefault();
        event.stopPropagation();
        const type = category.dataset["storyOverview"];
        form?.reset();
        if (type) {
          const box = form?.querySelector<HTMLInputElement>(`input[type="checkbox"][value="${type}"]`);
          if (box) box.checked = true;
        }
        openOverview(true);
        return;
      }

      if (target.closest("[data-toggle-stories]")) {
        if (overviewOpen) closeOverview();
        else openOverview();
        return;
      }

      const bioButton = target.closest<HTMLElement>("[data-toggle-target]");
      if (bioButton) {
        const selector = bioButton.dataset["toggleTarget"];
        const open = !bioButton.classList.contains("is-active");
        bioButton.classList.toggle("is-active", open);
        bioButton.setAttribute("aria-expanded", String(open));
        if (selector) root.querySelectorAll<HTMLElement>(selector).forEach((p) => setOpen(p, open));
        return;
      }

      const regionButton = target.closest<HTMLElement>("[data-accordion-target]");
      if (regionButton) {
        const parent = regionButton.closest<HTMLElement>("[data-accordion-parent]");
        const selector = regionButton.dataset["accordionTarget"];
        const panel = selector ? root.querySelector<HTMLElement>(selector) : null;
        if (!parent || !panel) return;
        const open = !parent.classList.contains("is-open");
        parent.classList.toggle("is-open", open);
        regionButton.setAttribute("aria-expanded", String(open));
        setOpen(panel, open);
        return;
      }

      const play = target.closest<HTMLElement>(".c-play-button[data-src]");
      if (play) {
        event.preventDefault();
        const src = play.dataset["src"] ?? "";
        if (!audio) {
          audio = new Audio();
          audio.addEventListener("ended", () => setPlaying(playingButton, false));
        }
        if (playingButton === play && !audio.paused) {
          audio.pause();
          setPlaying(play, false);
          return;
        }
        if (playingButton !== play) {
          setPlaying(playingButton, false);
          audio.src = src;
          playingButton = play;
        }
        void audio.play().then(() => setPlaying(play, true));
        return;
      }

      // Pages rebuilt here open without a full reload.
      const link = target.closest<HTMLAnchorElement>("a[href]");
      const href = link?.getAttribute("href");
      if (
        link &&
        href?.startsWith("/") &&
        !link.target &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.shiftKey &&
        event.button === 0
      ) {
        event.preventDefault();
        if (overviewOpen) closeOverview();
        router.history.push(href);
      }
    };
    root.addEventListener("click", onClick);
    cleanups.push(() => root.removeEventListener("click", onClick));

    listen(document, "keydown", (event) => {
      if (event.key === "Escape" && overviewOpen) closeOverview();
    });

    // The newsletter is run by the magazine itself; sign-ups continue on its newsletter page.
    root.querySelectorAll<HTMLFormElement>('form[action*="action=newsletter"]').forEach((f) => {
      const onSubmit = (event: Event) => {
        event.preventDefault();
        window.open("https://acidemagazine.com/newsletter/", "_blank", "noopener");
      };
      f.addEventListener("submit", onSubmit);
      cleanups.push(() => f.removeEventListener("submit", onSubmit));
    });

    root.querySelectorAll("[data-accordion-target], [data-toggle-target]").forEach((el) =>
      el.setAttribute("aria-expanded", "false"),
    );

    // Looping background films (HLS from Vimeo, or local mp4 via data-local-src),
    // played while on screen.
    const videos = Array.from(
      root.querySelectorAll<HTMLVideoElement>("video[data-hls-src], video[data-local-src]"),
    );
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (videos.length && !reduceMotion) {
      let cancelled = false;
      const players: Array<{ destroy: () => void }> = [];
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const video = entry.target as HTMLVideoElement;
          if (entry.isIntersecting) {
            // Local mp4s load lazily: a display:none video (e.g. the
            // mobile hero on desktop) never intersects, so it never
            // downloads its file.
            const localSrc = video.dataset["localSrc"];
            if (localSrc && !video.getAttribute("src")) video.src = localSrc;
            void video.play().catch(() => undefined);
          } else video.pause();
        });
      });
      const markPlaying = (video: HTMLVideoElement) => () =>
        video.closest(".c-moving-image")?.classList.add("is-playing", "is-loaded");
      // Local mp4 files need no HLS handling.
      videos.forEach((video) => {
        const localSrc = video.dataset["localSrc"];
        if (!localSrc) return;
        video.addEventListener("playing", markPlaying(video), { once: true });
        // Visible now: load at once so playback starts immediately.
        // Hidden (e.g. the mobile hero on desktop): the observer sets
        // src on first intersection instead.
        if (video.getClientRects().length > 0) video.src = localSrc;
        observer.observe(video);
      });
      void import("hls.js").then(({ default: Hls }) => {
        if (cancelled) return;
        videos.forEach((video) => {
          const src = video.dataset["hlsSrc"];
          if (!src) return;
          video.addEventListener("playing", markPlaying(video), { once: true });
          if (video.canPlayType("application/vnd.apple.mpegurl")) {
            video.src = src;
          } else if (Hls.isSupported()) {
            const hls = new Hls({ capLevelToPlayerSize: true });
            hls.loadSource(src);
            hls.attachMedia(video);
            players.push(hls);
          }
          observer.observe(video);
        });
      });
      cleanups.push(() => {
        cancelled = true;
        observer.disconnect();
        players.forEach((p) => p.destroy());
      });
    }

    return () => {
      cleanups.forEach((fn) => fn());
      BODY_CLASSES.forEach((c) => body.classList.remove(c));
      document.documentElement.style.overflow = "";
    };
  }, [html, router]);

  return <div ref={rootRef} data-barba="wrapper" dangerouslySetInnerHTML={{ __html: html }} />;
}
