# Showing Lamina inside another website

The site can be shown inside lamiakajal.com (and www.lamiakajal.com) with an iframe. Other websites cannot frame it, and the private `/admin` pages cannot be framed at all.

```html
<iframe
  src="https://lamina-lamiakajal.vercel.app"
  title="Lamina, an interactive ocean descent"
  allow="autoplay; fullscreen"
  loading="lazy"
  style="width:100%;height:80vh;border:0;border-radius:16px"
></iframe>
```

- Give it a tall box (at least 80% of the screen height) so there is room to scroll the dive.
- Scrolling inside an iframe scrolls the iframe, not the page around it. A button that opens the full site in a new tab is often nicer, especially on phones.
- Sound starts after the first tap inside the frame.
- To allow another domain, add it to the `frame-ancestors` line in `next.config.ts`.

## A project card for lamiakajal.com

If an iframe feels heavy, a card that opens the site in a new tab works well on phones too. Replace the image with a screenshot of your own.

```html
<article class="project">
  <img src="/images/lamina.jpg" alt="Lamina, an interactive ocean descent" loading="lazy" />
  <h3>Lamina</h3>
  <p>
    A scroll-driven 3D descent from the sunlit surface to 11,000 metres. Five ocean layers, 85 animals,
    seven languages, a submarine mode and a live sea card. Built with Next.js, React Three Fiber and Tailwind.
  </p>
  <a href="https://lamina-lamiakajal.vercel.app" target="_blank" rel="noopener">Open the dive</a>
  <a href="https://github.com/lamiakajal/lamina" target="_blank" rel="noopener">Source on GitHub</a>
</article>
```
