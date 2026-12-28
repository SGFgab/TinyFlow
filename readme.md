# TinyFlow — Guia Visual de Kalimba

O **TinyFlow** é um aplicativo web (PWA) feito para ajudar a tocar kalimba diretamente pelo celular, funcionando offline e com suporte a modelos de **10, 17 e 21 teclas**.

---

## ✨ Funcionalidades

- **Guia visual em tempo real:** Notas caem em direção às lâminas no ritmo da música, com cores distintas para o polegar esquerdo e direito.
- **Suporte a 3 modelos de kalimba:**
  - 10 teclas (Dó Maior)
  - 17 teclas (Dó Maior)
  - 21 teclas (Fá/Dó), com notação diferenciada para oitavas graves (ponto embaixo: `F̣4`, `G̣5`, `Ạ6`, `Ḅ7`) e agudas (ponto em cima: `C•1`, `D•2`, etc.).
- **Calibração física das lâminas:** Ajuste largura, altura e posição horizontal para alinhar as teclas da tela com a sua kalimba real (com salvamento separado para modo retrato e paisagem).
- **Modos de estudo:**
  - **Rolar:** Guia contínuo no ritmo com controle de velocidade (`0.5x` a `1.5x`).
  - **Treino (passo a passo):** Avança a música conforme você toca a tecla certa na tela ou pelo **microfone**.
  - **Trechos de 8 notas** e **Loop A-B** para praticar partes difíceis.
  - **Lições guiadas** integradas para iniciantes.
- **Ferramentas embutidas:**
  - **Afinador** pelo microfone em tempo real.
  - **Gravador de áudio** com reprodução e download.
  - **Metrônomo** sonoro e visual.
  - **Importador de tablaturas** com edição, exclusão, validação de notas e **backup em JSON**.
- **Progresso local:** Salva lições concluídas, músicas favoritas e a maior velocidade atingida em cada música (tudo via `localStorage`).
- **Temas:** Escuro Âmbar, Escuro Ciano, Madeira Quente e Alto Contraste Neon.
- **Offline / PWA:** Pode ser instalado na tela inicial do celular e usado sem internet.

---

## 📁 Estrutura de Arquivos

- `index.html` — Aplicação completa (interface, estilos, áudio, canvas, afinador, gravador, lições e importador).
- `sw.js` — Service Worker responsável pelo cache offline e atualizações do PWA.
- `manifest.json` — Metadados de instalação do aplicativo.
- `tailwind.css` — Estilos utilitários locais (sem dependência de CDN).
- `icon-192.png` / `icon-512.png` — Ícones do app.

---

## 🚀 Como Usar

### Localmente
Como o app utiliza Service Worker e acesso ao microfone, ele precisa ser servido via `http://localhost` ou `https://`:

```bash
# Exemplo com Python
python -m http.server 8000
```

Depois, abra `http://localhost:8000` no navegador.

### No celular (PWA)
1. Hospede os arquivos em qualquer servidor HTTPS (ex.: GitHub Pages, Netlify ou Vercel).
2. Abra o endereço no navegador do celular (Chrome/Safari).
3. Toque em **"Adicionar à tela inicial"** / **"Instalar aplicativo"**.

---

## 🎼 Formato das Tablaturas (Importação)

Você pode importar suas próprias músicas usando números, letras ou acordes separados por espaço:

| Sintaxe | Significado | Exemplo |
| --- | --- | --- |
| `1` a `7` | Oitava central (`C4` a `B4`) | `1 2 3 5` |
| `1'` ou `1*` | 1 oitava acima (`C5` a `B5`) | `1' 3' 5'` |
| `4,` a `7,` | Oitava grave para 21 teclas (`F3` a `B3`) | `4, 6, 1` |
| `nota:dur` | Duração em tempos | `1:1 5:2 3:0.5` |
| `(n1 n2 ...)` | Acorde (notas tocadas juntas) | `(1 3 5):2` |
| `-` ou `.` | Pausa | `-:1` |

---

## 🔄 Atualizando o App

Ao alterar arquivos estáticos (como `index.html` ou `tailwind.css`), lembre-se de incrementar a versão do cache em `sw.js`:

```javascript
const CACHE_NAME = 'tinyflow-v8';
```

Isso faz com que o banner **"Nova versão do TinyFlow disponível!"** apareça automaticamente para quem já tem o app instalado.