const path = require("path");
const webpack = require("webpack");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const ReactRefreshWebpackPlugin = require("@pmmmwh/react-refresh-webpack-plugin");
const dotenv = require("dotenv");
dotenv.config();
// const MiniCssExtractPlugin = require("mini-css-extract-plugin");
// const HTMLInlineCSSWebpackPlugin =
//   require("html-inline-css-webpack-plugin").default;

const isDevelopment = process.env.NODE_ENV !== "production";

console.log("isDevelopment", isDevelopment);

module.exports = {
  entry: "./src/main.tsx",
  output: {
    path: path.resolve(__dirname, "build"),
    filename: "[name].[contenthash].js",
    // filename: isDevelopment ? "[name].js" : "[name].[contenthash].js",
    clean: true,
    publicPath: "/",
  },
  resolve: {
    extensions: [".js", ".jsx", ".ts", ".tsx", ".json"],
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: [
          {
            loader: "ts-loader",
            options: {
              transpileOnly: true,
            },
          },
        ],
        exclude: /node_modules/,
      },
      {
        test: /\.css$/,
        use: ["style-loader", "css-loader", "postcss-loader"],
        // use: [
        //   MiniCssExtractPlugin.loader,
        //   "css-loader",
        //   "postcss-loader", // 添加 PostCSS loader
        // ],
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: "./index.html",
    }),
    // 注入环境变量到代码中
    new webpack.DefinePlugin({
      "process.env.VITE_API_BASE_URL": JSON.stringify(
        process.env.VITE_API_BASE_URL,
      ),
    }),
    // // 始终提取 CSS 为独立文件
    // new MiniCssExtractPlugin({
    //   filename: isDevelopment ? "[name].css" : "[name].[contenthash].css",
    // }),
    // new HTMLInlineCSSWebpackPlugin(),
    isDevelopment && new ReactRefreshWebpackPlugin(),
  ].filter(Boolean),
  devServer: {
    port: 3002,
    open: true,
    hot: true,
    // host: "0.0.0.0",
    // allowedHosts: "all",
    headers: {
      "Access-Control-Allow-Origin": "*",
    },
    client: {
      webSocketURL: "auto://0.0.0.0:0/ws",
    },
  },
};
