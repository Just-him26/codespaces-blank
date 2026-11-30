window.JarvisStocksBridge = (() => {
  return {
    check: (raw) => window.StocksEngine ? window.StocksEngine.run(raw) : "Stocks module loading.",
    render: (box) => window.StocksUI && window.StocksUI.render(box)
  };
})();
