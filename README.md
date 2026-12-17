# Pipa | Mãe Pipa Artes e Arteterapia

Landing page da Pipa (Alexandra dos Santos Correia): arteterapia, palhaçaria, arte por encomenda e projetos de arte para escolas, em São Paulo. O objetivo é levar o visitante a chamar a Pipa no WhatsApp.

## Como é feito

HTML, CSS e JavaScript puros, sem framework e sem etapa de build: os arquivos deste repositório são exatamente os que vão para o ar.

- `index.html`: a página inteira.
- `css/styles.css`: estilos, com as cores da marca no topo (`:root`).
- `js/main.js`: links de WhatsApp, menu, abas, galeria ampliada, formulário, barra fixa no celular.
- `js/rabiola.js`: a linha rosa (a "rabiola" da pipa) que se desenha com a rolagem.
- `img/`, `video/`, `fonts/`: imagens em WebP (480/800/1200 px), vídeos comprimidos com capas e legendas, fontes hospedadas no próprio site (licença OFL).

## Ver no computador

Na pasta do site: `python -m http.server 8765` e abra http://127.0.0.1:8765/

## Antes de publicar

- **WhatsApp:** o número fica na constante `WHATSAPP` no topo de `js/main.js` e também nos links do `index.html` (busque `5511970548380`).
- **Domínio:** `https://maepipaartesearteterapia.oseuprofissional.com.br` (aparece no `index.html`, no `robots.txt`, no `sitemap.xml` e no `llms.txt`).

## Publicação

Site estático na Hostinger, puxado deste repositório pelo GitHub.

## Desenvolvimento

Desenvolvido por [RafaDev01](https://www.linkedin.com/in/rafaelnascimento1999/).
