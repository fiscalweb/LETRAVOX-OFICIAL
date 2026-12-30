(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const key = (window.LETRAVOX_CONFIG || {}).YOUTUBE_API_KEY || "";
  const products = [
    {name:"Kit Lavagem Automotiva",price:"R$160,40",image:"assets/kit-lavagem.jpg",url:"https://s.shopee.com.br/gMpmk0P1q"},
    {name:"Maiô Body Chic Praia",price:"R$54,90",image:"assets/maio-body.jpg",url:"https://s.shopee.com.br/1qYiepgBpz"},
    {name:"Lingerie Schoolgirl",price:"R$19,90",image:"assets/lingerie.jpg",url:"https://s.shopee.com.br/4VZTLoeyCt"},
    {name:"Roçadeira a Gasolina",price:"R$319,90",image:"assets/rocadeira.jpg",url:"https://s.shopee.com.br/7fWV7ZrhKR"},
    {name:"Kit 3 Bolsas Femininas",price:"R$129,00",image:"assets/bolsas.jpg",url:"https://s.shopee.com.br/7fWPHdFKdl"},
    {name:"Kit 3 Hidratantes",price:"R$55,98",image:"",url:"https://s.shopee.com.br/10zVLDHjZf"},
    {name:"Batom Líquido",price:"R$8,25",image:"",url:"https://s.shopee.com.br/4qCDSQ4a1p"},
    {name:"Camisola de Renda",price:"R$27,90",image:"",url:"https://s.shopee.com.br/AUqZETCHHu"},
    {name:"Casinha para Cachorro",price:"R$44,99",image:"",url:"https://s.shopee.com.br/AADkPhx4wq"},
    {name:"Ração Magnus",price:"R$66,90",image:"",url:"https://s.shopee.com.br/8fOwctglWd"}
  ];
  const list = $("products");
  list.innerHTML = products.map((p,i) => `
    <article class="product">
      ${p.image ? `<img src="${p.image}" alt="${p.name}" loading="lazy">` : `<div class="photo-pending"><span>Foto no anúncio</span></div>`}
      <div class="product-body"><h3>${p.name}</h3><div class="price">${p.price}</div>
      <a class="buy" href="${p.url}" target="_blank" rel="noopener sponsored nofollow">🛍 Comprar na Shopee</a></div>
    </article>`).join("");
  $("prev").addEventListener("click", () => list.scrollBy({left:-list.clientWidth*.8,behavior:"smooth"}));
  $("next").addEventListener("click", () => list.scrollBy({left:list.clientWidth*.8,behavior:"smooth"}));

  function showMessage(title, message) {
    $("video").innerHTML = `<div class="video-empty"><div class="big-play">▶</div><h3>${title}</h3><p>${message}</p></div>`;
    $("videoCaption").textContent = message;
  }
  async function searchYouTube(q) {
    $("video").innerHTML = '<div class="video-empty"><h3>🔎 Procurando no YouTube…</h3><p>Aguarde um instante.</p></div>';
    $("videoCaption").textContent = "Buscando vídeos relacionados...";
    if (!key || key.includes("COLE_SUA")) {
      const url = "https://www.youtube.com/results?search_query=" + encodeURIComponent(q + " clipe oficial");
      $("openYoutube").href = url;
      showMessage("Busca pronta no YouTube", "A chave de pesquisa automática ainda não foi configurada. Toque em “Assistir no YouTube” para ver os resultados da sua pesquisa.");
      return;
    }
    try {
      const params = new URLSearchParams({part:"snippet",type:"video",maxResults:"8",q:q,safeSearch:"moderate",key:key});
      const response = await fetch("https://www.googleapis.com/youtube/v3/search?" + params.toString());
      const data = await response.json();
      if (!response.ok) {
        const reason = data?.error?.errors?.[0]?.reason || "";
        if (response.status === 403 && reason === "quotaExceeded") throw new Error("A cota diária da API foi atingida. Tente novamente amanhã.");
        if (response.status === 403) throw new Error("O Google recusou a chave. Confira a API ativada e as restrições de domínio.");
        throw new Error(data?.error?.message || "Erro ao consultar o YouTube.");
      }
      const first = (data.items || []).find(x => x.id?.videoId);
      if (!first) throw new Error("Nenhum vídeo encontrado. Tente pesquisar pelo nome do cantor.");
      const id = first.id.videoId;
      $("video").innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=0&playsinline=1&rel=0" title="Vídeo do YouTube" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;
      $("openYoutube").href = "https://www.youtube.com/watch?v=" + encodeURIComponent(id);
      $("videoCaption").textContent = "Resultado: " + first.snippet.title + " — " + first.snippet.channelTitle + ".";
      $("lyricsBox").innerHTML = "<strong>Letra da Música</strong><p>O Letravox não disponibiliza letras completas sem licença ou autorização dos titulares dos direitos autorais.</p>";
      $("musica").scrollIntoView({behavior:"smooth",block:"start"});
    } catch (err) {
      const url = "https://www.youtube.com/results?search_query=" + encodeURIComponent(q);
      $("openYoutube").href = url;
      showMessage("Não foi possível incorporar o vídeo", (err.message || "Falha de conexão.") + " Você ainda pode abrir os resultados no YouTube pelo botão acima.");
    }
  }
  $("searchForm").addEventListener("submit", e => {
    e.preventDefault();
    const q = $("query").value.trim();
    if (!q) { $("query").focus(); $("videoCaption").textContent = "Digite o nome de uma música ou cantor."; return; }
    searchYouTube(q);
  });
  $("copyLyrics").addEventListener("click", async () => {
    const text = $("lyricsBox").innerText;
    try { await navigator.clipboard.writeText(text); $("copyLyrics").textContent = "✓ Copiado"; }
    catch { $("copyLyrics").textContent = "Não foi possível copiar"; }
    setTimeout(() => $("copyLyrics").textContent = "▣  Copiar Letra", 1800);
  });
})();