(() => {
  if (!window.JarvisServices) return;
  window.JarvisServices.register("gen_password", async () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*";
    const arr = new Uint32Array(16);
    crypto.getRandomValues(arr);
    let pass = "";
    for (let i = 0; i < arr.length; i++) pass += chars.charAt(arr.at(i) % chars.length);
    return { cardTitle: "GENERATED 16-CHAR PASSWORD", cardText: pass, speech: "Generated a secure 16-character password. Click Copy to save it." };
  });
})();
