// @ts-check
// Note: type annotations allow type checking and IDEs autocompletion

import {themes as prismThemes} from 'prism-react-renderer';

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'EOSCore Documentation',
  tagline: 'EOSCore Documentation',
  url: 'https://eoscore.eeldev.com',
  baseUrl: '/',
  onBrokenLinks: 'throw',
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },
  favicon: 'img/eeldev_icon.png',
  organizationName: 'eeldev-docs', // Usually your GitHub org/user name.
  projectName: 'doc.eoscore', // Usually your repo name.
  plugins: [require.resolve("docusaurus-plugin-image-zoom")],
  themes: [
    [
      require.resolve("@easyops-cn/docusaurus-search-local"),
      /** @type {import("@easyops-cn/docusaurus-search-local").PluginOptions} */
      ({
        hashed: true,
        // Docs are served from the site root
        docsRouteBasePath: '/',
        indexBlog: false,
        highlightSearchTermsOnTargetPage: true,
      }),
    ],
  ],
  deploymentBranch: 'deployment',
  trailingSlash: false,
  customFields: {
    productName: 'EOSCore',
  },
  stylesheets: [
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap',
  ],

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          routeBasePath: '/',
          sidebarPath: require.resolve('./sidebars.js'),
          async sidebarItemsGenerator(args) {
            const items = await args.defaultSidebarItemsGenerator(args);
            if (args.item.dirName !== 'docfiles') return items;

            const multiplayer = items.find(
              (item) => item.type === 'category' && item.label === 'Multiplayer',
            );
            if (!multiplayer || multiplayer.type !== 'category') return items;

            const titles = new Map(args.docs.map((doc) => [doc.id, doc.title]));
            const label = (item) => item.label ?? (item.type === 'doc' ? titles.get(item.id) ?? item.id : '');

            function sortByLabel(children) {
              children.sort((a, b) => label(a).localeCompare(label(b), 'en'));
              for (const child of children) {
                if (child.type === 'category') sortByLabel(child.items);
              }
            }

            sortByLabel(multiplayer.items);
            return items;
          },
          // Please change this to your repo.
          //editUrl: 'https://github.com/facebook/docusaurus/tree/main/packages/create-docusaurus/templates/shared/',
        },
        blog: {
          path: 'changelog',
          routeBasePath: 'changelog',
          blogTitle: 'EOSCore Changelog',
          blogDescription: 'Release notes for EOSCore',
          blogSidebarTitle: 'Recent releases',
          showReadingTime: false,
          onUntruncatedBlogPosts: 'ignore',
          feedOptions: {
            type: 'rss',
            title: 'EOSCore Changelog',
            description: 'Release notes for EOSCore',
          },
        },
        googleTagManager: {
          containerId: 'GTM-KF4QKKNX',
        },
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      zoom: {
        selector: '.markdown :not(em) > img',
        config: {
          // options you can specify via https://github.com/francoischalifour/medium-zoom#usage
          background: {
            light: 'rgb(255, 255, 255)',
            dark: 'rgb(17, 18, 20)'
          }
        }
      },
      colorMode: {
        defaultMode: 'dark',
        respectPrefersColorScheme: false,
      },
      navbar: {
        items: [
          { href: 'https://eeldev.com', label: 'Website', position: 'right' },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'eelDev',
            items: [
              { label: 'Website', href: 'https://eeldev.com' },
              { label: 'EOSCore on Fab', href: 'https://www.fab.com/listings/8e78818d-4662-4c6d-8ab2-6e22b9d3595e' },
            ],
          },
          {
            title: 'Community',
            items: [
              { label: 'Discord', href: 'https://discord.gg/3Yu7pEy' },
              { label: 'YouTube', href: 'https://www.youtube.com/channel/UC6Rhr_F5BxwfTtcADVPUNYA' },
              { label: 'Twitter', href: 'https://twitter.com/dryeeldev' },
            ],
          },
        ],
        copyright: `Copyright © ${new Date().getFullYear()} eelDev AB`,
      },
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.vsDark,
      },
    }
    ),
};

export default config;