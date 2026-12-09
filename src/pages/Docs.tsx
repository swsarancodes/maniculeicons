import { getIcon } from '@maniculeicons/icons'
import { Icon } from '@maniculeicons/react'
import { Code } from '../components/ui'
import { usePrefs } from '../lib/prefs'

const SECTIONS = [
  ['install', 'Install'],
  ['react', 'React'],
  ['props', 'Props'],
  ['provider', 'Defaults'],
  ['styles', 'Styles'],
  ['vanilla', 'Vanilla JS'],
  ['web-component', 'Web component'],
  ['svg', 'SVG & sprites'],
  ['css', 'CSS & data URIs'],
  ['a11y', 'Accessibility'],
  ['site', 'Using the site'],
  ['lab', 'The Lab'],
  ['contribute', 'Drawing icons'],
] as const

const PROPS: [string, string, string, string][] = [
  ['variant', "'outline' | 'solid' | 'duotone' | 'bulk' | 'gradient' | 'glass' | 'animated'", "'outline'", 'Which style to render.'],
  ['size', 'number | string', '24', 'Width and height. Numbers are pixels.'],
  ['strokeWidth', 'number', '2', 'Line weight on the 24px grid.'],
  ['absoluteStrokeWidth', 'boolean', 'false', 'Keep the line at strokeWidth pixels at any size.'],
  ['color', 'string', "'currentColor'", 'Main color. Follows the text color by default.'],
  ['secondaryColor', 'string', "'#FF5A36'", 'Second color for gradient and glass.'],
  ['tintOpacity', 'number', '0.3 / 0.4', 'Strength of the tint in duotone and bulk.'],
  ['duration', 'number', '0.9', 'Animated: seconds for one layer to draw.'],
  ['loop', 'boolean', 'false', 'Animated: draw, hold and erase forever.'],
  ['title', 'string', '—', 'Accessible name. Makes the icon a labelled image.'],
  ['…svg props', 'SVGProps', '—', 'className, style, onClick, aria-* and the rest pass through.'],
]

export default function Docs() {
  const { ink, accent } = usePrefs()
  const cam = getIcon('camera')!
  return (
    <div className="docs">
      <nav className="docs-nav" aria-label="On this page">
        <p className="muted">Documentation</p>
        {SECTIONS.map(([id, label]) => (
          <a key={id} href={`#/docs/#${id}`}>
            {label}
          </a>
        ))}
      </nav>

      <article className="prose">
        <h1>Documentation</h1>
        <p className="lede">Three packages built from the same icon sources. Pick the one that matches how you build.</p>

        <h2 id="install">Install</h2>
        <table>
          <tbody>
            <tr>
              <td><code>@maniculeicons/react</code></td>
              <td>React components, one per icon. Most people want this.</td>
            </tr>
            <tr>
              <td><code>@maniculeicons/icons</code></td>
              <td>Framework-free core: icon data and an SVG renderer. Use it with Vue, Svelte, Solid, servers or build scripts.</td>
            </tr>
            <tr>
              <td><code>@maniculeicons/svg</code></td>
              <td>Plain SVG files and sprites for every style. No JavaScript.</td>
            </tr>
          </tbody>
        </table>
        <Code lang="shell" code={`npm i @maniculeicons/react\n# or\nbun add @maniculeicons/react`} />

        <h2 id="react">React</h2>
        <p>
          Every icon is a named export ending in <code>Icon</code>. Names are the PascalCase of the library name: <code>map-pin</code> →{' '}
          <code>MapPinIcon</code>.
        </p>
        <Code
          lang="tsx"
          code={`import { CameraIcon } from '@maniculeicons/react'

<CameraIcon />                                  // outline, 24px, currentColor
<CameraIcon variant="solid" size={20} />
<CameraIcon variant="glass" color="#16140F" secondaryColor="#FF5A36" />
<CameraIcon variant="animated" loop />`}
        />
        <div className="demo-row">
          {(['outline', 'solid', 'glass', 'animated'] as const).map((v) => (
            <Icon key={v} icon={cam} variant={v} size={36} color={ink} secondaryColor={accent} loop={v === 'animated'} />
          ))}
        </div>
        <p>
          Need to pick an icon by name at runtime — from a CMS, say? Use <code>DynamicIcon</code>. It pulls in the whole set, so prefer named
          imports elsewhere.
        </p>
        <Code lang="tsx" code={`import { DynamicIcon } from '@maniculeicons/react/dynamic'\n\n<DynamicIcon name={item.icon} variant="duotone" />`} />

        <h2 id="props">Props</h2>
        <div className="table-wrap">
          <table className="props">
            <thead>
              <tr>
                <th>Prop</th>
                <th>Type</th>
                <th>Default</th>
                <th>What it does</th>
              </tr>
            </thead>
            <tbody>
              {PROPS.map(([p, t, d, w]) => (
                <tr key={p}>
                  <td><code>{p}</code></td>
                  <td><code className="type">{t}</code></td>
                  <td><code>{d}</code></td>
                  <td>{w}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 id="provider">Defaults with a provider</h2>
        <p>Set props once for a whole subtree. Props on an icon still win; providers nest.</p>
        <Code
          lang="tsx"
          code={`import { ManiculeProvider } from '@maniculeicons/react'

<ManiculeProvider variant="duotone" size={20} strokeWidth={1.75}>
  <Sidebar />
</ManiculeProvider>`}
        />

        <h2 id="styles">How the styles work</h2>
        <p>
          Each icon is drawn once on a 24px grid as a few layers. Every layer has a role, and each style paints the roles differently:
        </p>
        <table>
          <thead>
            <tr>
              <th>Role</th>
              <th>Outline</th>
              <th>Solid · Gradient</th>
              <th>Duotone</th>
              <th>Bulk</th>
              <th>Glass</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>base</code></td>
              <td>line</td>
              <td>filled</td>
              <td>line</td>
              <td>40% fill</td>
              <td>frosted front</td>
            </tr>
            <tr>
              <td><code>accent</code></td>
              <td>line</td>
              <td>filled, gap around it</td>
              <td>line + tint</td>
              <td>full fill</td>
              <td>vivid back</td>
            </tr>
            <tr>
              <td><code>line</code></td>
              <td>line</td>
              <td>line</td>
              <td>line</td>
              <td>line</td>
              <td>line</td>
            </tr>
            <tr>
              <td><code>cut</code></td>
              <td>line</td>
              <td>punched out</td>
              <td>line</td>
              <td>line on top</td>
              <td>line</td>
            </tr>
          </tbody>
        </table>
        <p>
          <strong>Animated</strong> draws the outline in, layer by layer, using SMIL — so it works in an <code>&lt;img&gt;</code> tag and in
          static SVG files, with no CSS or JavaScript to set up.
        </p>

        <h2 id="vanilla">Vanilla JS, Vue, Svelte, servers</h2>
        <p>
          <code>renderSvg</code> returns a string; <code>iconToNode</code> returns a small element tree you can map to any framework.
        </p>
        <Code
          lang="ts"
          code={`import { getIcon, renderSvg } from '@maniculeicons/icons'

const svg = renderSvg(getIcon('camera')!, {
  style: 'gradient',
  size: 32,
  color: '#16140F',
  secondaryColor: '#FF5A36',
})
button.innerHTML = svg`}
        />

        <h2 id="web-component">Web component</h2>
        <p>
          <code>{'<manicule-icon>'}</code> works anywhere HTML does — Vue, Svelte, Astro, Angular, Rails or a static page. It renders into
          light DOM, so <code>color</code> and <code>currentColor</code> inherit as usual, and every React prop has an attribute.
        </p>
        <Code
          lang="html"
          code={`<script type="module">
  import '@maniculeicons/icons/element'
</script>

<manicule-icon name="bell"></manicule-icon>
<manicule-icon name="camera" variant="duotone" size="32"></manicule-icon>
<manicule-icon name="heart" variant="glass" secondary-color="#FF5A36"></manicule-icon>
<manicule-icon name="mail" variant="animated" loop label="Inbox"></manicule-icon>`}
        />
        <p>
          Attributes: <code>name</code>, <code>variant</code>, <code>size</code>, <code>stroke-width</code>,{' '}
          <code>absolute-stroke-width</code>, <code>color</code>, <code>secondary-color</code>, <code>tint-opacity</code>,{' '}
          <code>duration</code>, <code>loop</code> and <code>label</code> (an accessible name; without it the icon is hidden from screen
          readers). The element includes every icon, so for the smallest bundle in a framework app, prefer the renderer or React package.
        </p>

        <h2 id="svg">SVG files & sprites</h2>
        <p>
          <code>@maniculeicons/svg</code> has a folder per style and a sprite per style. Files use <code>currentColor</code>, so they inherit text
          color when inlined.
        </p>
        <Code
          lang="html"
          code={`<!-- one file -->
<img src="node_modules/@maniculeicons/svg/duotone/camera.svg" width="24" height="24" alt="">

<!-- sprite: include sprite-outline.svg once, then -->
<svg width="24" height="24"><use href="#camera" /></svg>`}
        />

        <h2 id="css">CSS & data URIs</h2>
        <p>
          No build step at all? Every icon panel in the library has <strong>CSS</strong> and <strong>Data URI</strong> tabs. Single-color
          styles come out as a mask, so the icon takes the element’s <code>color</code> like text does; gradient and glass keep their colors
          as a background image.
        </p>
        <Code
          lang="css"
          code={`.icon-bell {
  display: inline-block;
  width: 24px;
  height: 24px;
  background-color: currentColor;
  mask: url("data:image/svg+xml,…") center / contain no-repeat;
}

/* <span class="icon-bell"></span> */`}
        />

        <h2 id="a11y">Accessibility</h2>
        <ul>
          <li>
            Icons are decorative by default and render with <code>aria-hidden="true"</code>.
          </li>
          <li>
            Pass <code>title</code> (or <code>aria-label</code>) and the icon becomes <code>role="img"</code> with that name.
          </li>
          <li>For icon-only buttons, label the button, not the icon.</li>
          <li>The animated style runs once by default; use <code>loop</code> sparingly.</li>
        </ul>
        <Code lang="tsx" code={`<button aria-label="Delete file">\n  <TrashIcon />\n</button>\n\n<WifiOffIcon title="Offline" />`} />

        <h2 id="site">Using the site</h2>
        <ul>
          <li>
            <strong>Search forgives.</strong> Plurals, synonyms and typos land: <em>gear</em> finds settings, <em>calender</em> finds
            calendar, <em>photos</em> finds camera and image.
          </li>
          <li>
            <strong>Favorites and Recent.</strong> Star icons from a tile, the icon panel or ⌘K (<kbd>⌥</kbd> <kbd>↵</kbd>). Icons you open,
            copy or download land in Recent. Both live in your browser only.
          </li>
          <li>
            <strong>Keys on a tile.</strong> With a tile focused, <kbd>C</kbd> copies its SVG, <kbd>S</kbd> adds it to Studio and{' '}
            <kbd>F</kbd> stars it. In the icon panel, <kbd>1</kbd>–<kbd>7</kbd> switch style.
          </li>
          <li>
            <strong>Studio mockups.</strong> Switch the Studio canvas to <em>Mockup</em> (or press <kbd>M</kbd>) to see your styled set in a
            phone app, a desktop window and a home screen before you export it.
          </li>
          <li>
            <strong>Draw to search.</strong> Can’t name it? Press <kbd>D</kbd> in the library (or the pen in the search field) and sketch
            the shape. Icons are ranked by likeness while you draw, and a text query narrows the field further.
          </li>
          <li>
            <strong>Works offline.</strong> After your first visit the site is cached; install it from the browser menu to keep it a click
            away.
          </li>
          <li>
            <strong>Every shortcut</strong> is one <kbd>?</kbd> away.
          </li>
        </ul>

        <h2 id="lab">The Lab</h2>
        <p>
          The <a href="#/lab">Lab</a> is the renderer handed over: draw an icon as layers and see it in all seven styles while you work.
        </p>
        <ul>
          <li>
            <strong>Layers and roles.</strong> Add a path, circle, rect, ellipse, line or poly, then give it a role — base, accent, line or
            cut. The <em>Anatomy</em> view tints each layer by its role.
          </li>
          <li>
            <strong>Direct editing.</strong> Drag a shape to move it and its handles to reshape it — path nodes and curve handles included.
            Everything snaps to the half-pixel; hold <kbd>⌥</kbd> to move freely.
          </li>
          <li>
            <strong>Import anything.</strong> Paste or drop SVG from another icon set (16, 20, 32 and 48px grids are rescaled to 24), bare
            path data, or an icon definition copied from a category file.
          </li>
          <li>
            <strong>Remix.</strong> Every icon panel has <em>Remix in Lab</em>; <code>#/lab/camera</code> opens the camera’s drawing.
          </li>
          <li>
            <strong>Checks as you go.</strong> The same rules <code>bun run check</code> enforces, plus a few drawing tips, and the nearest
            look-alikes already in the set so you don’t draw a duplicate.
          </li>
          <li>
            <strong>Take it with you.</strong> Copy the icon source ready to paste into a category file, copy SVG in any style, share the
            drawing as a link, or propose it as an icon request with everything filled in.
          </li>
        </ul>

        <h2 id="contribute">Drawing icons</h2>
        <p>An icon is a few lines of TypeScript. Here is the camera:</p>
        <Code
          lang="ts"
          code={`{
  name: 'camera',
  category: 'media',
  tags: ['photo', 'picture', 'snapshot'],
  layers: [
    { path: 'M3 9a2 2 0 0 1 2-2h2.2l1.4-2.1A2 2 0 0 1 10.3 4h3.4…Z' }, // base
    { circle: [12, 13, 3.5], role: 'accent' },                        // lens
  ],
}`}
        />
        <p>
          The quickest way to draw one is the <a href="#/lab">Lab</a>. From the command line, run the contact sheet to see your drawing in every style, and the checker to catch open shapes and off-grid geometry. The full
          guide lives in <code>docs/DRAWING-ICONS.md</code>.
        </p>
        <Code lang="shell" code={`bun scripts/sheet.ts --names camera --scale 3\nbun scripts/check.ts`} />
      </article>
    </div>
  )
}
