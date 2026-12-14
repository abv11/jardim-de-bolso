# Cozy Kawaii Arcade — Coletânea 4 em 1

Uma coletânea web de **4 minijogos casuais** com estética **Cozy Watercolor & Kawaii Pastel** (inspirada em *Stardew Valley* e *Littlest Pet Shop*), conectados por uma economia compartilhada de **Moedas de Patinha**.

---

## Os 4 Jogos Incluídos

1. **Fruit Merge (Suika Style)**
   - Solte e combine 11 frutas fofas baseadas em física 2D (Matter.js) até formar a melancia gigante sem ultrapassar a linha limite.
2. **Bunny Bakery (Cozinha dos Coelhos)**
   - Memorize a sequência dos ingredientes em 4 segundos e ajude os coelhinhos chefs a preparar os doces antes que o tempo acabe.
3. **Cat Cozy Petshop**
   - Cuide de gatinhos cabeçudinhos, atenda aos desejos deles e decore o quarto comprando caminhas, casinhas, arranhadores e brinquedos com as moedas ganhas nos outros jogos.
4. **Meow Cards (Baralho Fofo)**
   - Use combos estratégicos de cartas (Peixe, Brincadeira, Soneca e Ronronar Mágico) para deixar os gatinhos clientes 100% felizes e ganhar mais Moedas de Patinha.

---

## Tecnologias Utilizadas

- **Frontend:** HTML5, CSS3 (Variáveis, Grid/Flexbox e Animações 3D) e JavaScript (ES6+).
- **Motor de Física:** [Matter.js](https://brm.io) (via CDN).
- **Áudio:** Web Audio API (efeitos sonoros sintetizados diretamente no navegador, sem arquivos externos).
- **Geração de Assets:** Python 3 + Biblioteca `Pillow` (`PIL`) para geração procedural de sprites `.png` em estilo aquarela kawaii.
- **Persistência:** `localStorage` para salvar recordes, saldo de moedas e itens comprados no Petshop.

---

## Estrutura de Pastas

```text
cozy-kawaii-arcade/
├── assets/                 # Sprites PNG gerados pelo script Python
├── index.html              # Estrutura do Hub Central e telas dos jogos
├── style.css               # Estilização pastel, molduras e animações
├── main.js                 # Controle de telas, economia de moedas e áudio
├── fruitMerge.js           # Lógica e física do Fruit Merge
├── bunnyBakery.js          # Lógica de receitas e tempo do Bunny Bakery
├── petshop.js              # Simulador de cuidados e lojinha do Petshop
├── cardGame.js             # Lógica do jogo de cartas Meow Cards
├── generate_all_assets.py  # Script gerador de imagens PNG
└── README.md               # Documentação do projeto
```

---

## Como Rodar o Projeto

### 1. Gerar as imagens (caso a pasta `assets/` ainda não exista)
Certifique-se de ter o Python instalado e execute no terminal:

```bash
pip install pillow
python generate_all_assets.py
```

### 2. Iniciar o jogo no navegador
Como o projeto utiliza módulos JavaScript e carregamento de imagens locais, abra-o através de um servidor local:

- **No VS Code:** Clique com o botão direito no arquivo `index.html` e selecione **"Open with Live Server"**.
- **Via Python (Terminal):**
  ```bash
  python -m http.server 8000
  ```
  Depois acesse `http://localhost:8000` no navegador.
- **No Replit:** Basta clicar no botão **Run** no topo da tela.

---

## Como Funciona a Economia Compartilhada

- Jogue **Fruit Merge**, **Bunny Bakery** ou **Meow Cards** para acumular **Moedas de Patinha**.
- Entre no **Cat Cozy Petshop** e acesse a **Lojinha** para desbloquear novos móveis, brinquedos e adotar novos gatinhos.
- Todo o seu progresso fica salvo automaticamente no navegador.
