export default {
  default: {
    paths: ["src/features/**/*.feature"],
    import: ["src/features/step-definitions/**/*.js"],
    format: ["progress"],
    publishQuiet: true
  }
};