// const path = require("path");
// const TerserPlugin = require("terser-webpack-plugin");
// const webpack = require("webpack"); // 👈 Import webpack to use the ProvidePlugin/Polyfills

// module.exports = {
//   // Set mode to 'development' during testing, switch to 'production' for final build
//   mode: "production",

//   entry: path.join(__dirname, "src/index.js"),

//   output: {
//     path: path.join(__dirname, "dist"),
//     filename: "bundle.min.js",
//     // assetModuleFilename is now handled via 'type: "asset/resource"' rule
//     library: "MyWidget",
//     libraryTarget: "umd",
//     umdNamedDefine: true,
//     clean: true,
//   },

//   module: {
//     rules: [
//       {
//         test: /\.css$/,
//         // NOTE: If you are using Tailwind/PostCSS, you need postcss-loader here
//         use: ["style-loader", "css-loader"],
//       },
//       {
//         test: /\.(gif|svg|jpg|png)$/,
//         type: "asset/resource", // Webpack 5 standard way to handle assets
//         generator: {
//           filename: "assets/[name][ext]",
//         },
//       },
//       {
//         test: /\.(js|jsx)$/, // ✅ Add jsx support
//         exclude: /node_modules/,
//         use: {
//           loader: "babel-loader",
//           options: {
//             cacheDirectory: true,
//             presets: [
//               "@babel/preset-env",
//               ["@babel/preset-react", { runtime: "automatic" }], // ✅ Handles JSX
//             ],
//           },
//         },
//       },
//     ],
//   },

//   // 🐛 FIX 1: Add resolve.fallback for Node.js core modules
//   resolve: {
//     extensions: [".js", ".jsx"],
//     fallback: {
//       // Fixes the 'assert' error
//       assert: false,
//       // Fixes the 'url' error
//       url: require.resolve("url/"),
//       // Fixes the axios adapter errors (http/https/stream/util)
//       http: require.resolve("stream-http"),
//       https: require.resolve("https-browserify"),
//       stream: require.resolve("stream-browserify"),
//       util: require.resolve("util/"),
//       buffer: require.resolve("buffer/"),
//     },
//   },

//   // 🐛 FIX 2: Correctly define plugins as an array, not an object.
//   // Note: PostCSS configuration is usually done outside of the Webpack config in a postcss.config.js file.
//   // If you must define it here, you need the PostCSS Plugin.
//   plugins: [
//     new TerserPlugin({
//       parallel: true,
//       terserOptions: {
//         compress: true,
//       },
//     }),
//     // FIX for 'buffer' globally used by some old polyfills/libraries
//     new webpack.ProvidePlugin({
//       Buffer: ["buffer", "Buffer"],
//     }),
//     // You would add your PostCSS plugin here if necessary,
//     // but the syntax in your original code was completely wrong.
//     // e.g., new require('postcss-loader').Plugin({ /* options */ })
//   ],

//   optimization: {
//     minimize: true,
//     // TerserPlugin is already included in plugins array above
//   },

//   devServer: {
//     static: path.join(__dirname, "dist"),
//     compress: true,
//     port: 3001,
//     hot: true, // Generally use hot: true for modern React development
//   },
// };

const path = require("path");
const TerserPlugin = require("terser-webpack-plugin");
const webpack = require("webpack");

module.exports = {
  // Set mode to 'production' for final build
  mode: "production",

  // 💡 Ensure your main entry point file is correct. It should import Root/App.
  entry: path.join(__dirname, "src/index.js"),

  output: {
    path: path.join(__dirname, "dist"),
    filename: "bundle.min.js",
    library: "MyWidget",
    libraryTarget: "umd",
    umdNamedDefine: true,
    clean: true,
  },

  module: {
    rules: [
      {
        test: /\.css$/,
        use: ["style-loader", "css-loader"],
      },
      {
        test: /\.(gif|svg|jpg|png)$/,
        type: "asset/resource",
        generator: {
          filename: "assets/[name][ext]",
        },
      },
      {
        test: /\.(js|jsx)$/,
        exclude: /node_modules/,
        use: {
          loader: "babel-loader",
          options: {
            cacheDirectory: true,
            presets: [
              "@babel/preset-env",
              ["@babel/preset-react", { runtime: "automatic" }], // Crucial for JSX
            ],
          },
        },
      },
    ],
  },

  // ✅ FIX 1: Use alias and fallback together for robust polyfilling
  resolve: {
    extensions: [".js", ".jsx"],
    // ➡️ NEW: Explicitly alias 'process' to the browser polyfill
    alias: {
      process: "process/browser",
    },
    fallback: {
      assert: false,
      url: require.resolve("url/"),
      http: require.resolve("stream-http"),
      https: require.resolve("https-browserify"),
      stream: require.resolve("stream-browserify"),
      util: require.resolve("util/"),
      buffer: require.resolve("buffer/"),
      crypto: require.resolve("crypto-browserify"),
    },
  },

  plugins: [
    new TerserPlugin({
      parallel: true,
      terserOptions: {
        compress: true,
      },
    }),
    // FIX for 'buffer' globally used by some old polyfills/libraries
    new webpack.ProvidePlugin({
      Buffer: ["buffer", "Buffer"],
      // ❌ REMOVED: process: "process/browser" - The alias handles this better.
    }),
  ],

  optimization: {
    minimize: true,
  },

  devServer: {
    static: path.join(__dirname, "dist"),
    compress: true,
    port: 3001,
    hot: true,
  },
};
