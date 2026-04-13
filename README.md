# Carbon Calculator - Pegada de Carbono no Transporte

Aplicação web estática para calcular e comparar emissões de CO₂ em diferentes meios de transporte, com foco em educação ambiental e tomada de decisão mais sustentável.

## Demonstração do que o projeto faz

- Calcula emissões para **4 modais** ao mesmo tempo:
  - Bicicleta
  - Ônibus
  - Carro
  - Caminhão
- Permite informar distância de 2 formas:
  - **Modo automático**: origem/destino entre 28 cidades brasileiras
  - **Modo manual**: entrada livre em km (desativa o automático)
- Mostra:
  - Comparativo visual com barras animadas
  - Economia ambiental em relação ao carro
  - Simulação de compensação via créditos de carbono
  - Equivalências ambientais (árvores, LED e banhos quentes)

## Tecnologias

- **HTML5 semântico**
- **CSS3 puro**
- **JavaScript vanilla (ES6+)**

> Sem frameworks e sem bibliotecas externas.

## Fórmulas e constantes usadas

### Fatores de emissão (kg CO₂/km)

- Bicicleta: `0`
- Ônibus: `0.089`
- Carro: `0.12`
- Caminhão: `0.96`

### Créditos de carbono

- `1 crédito = 1.000 kg CO₂`
- Preço base: `R$ 45,00 / crédito`
- Faixa simulada na interface: `R$ 25,00` a `R$ 85,00`

### Fórmulas

- `Emissão (kg CO₂) = Distância (km) × Fator de emissão`
- `Economia = Emissão do carro − Emissão do transporte selecionado`
- `Créditos = Emissão total / 1.000`
- `Custo estimado = Créditos × Preço por crédito`

## Estrutura do projeto

```bash
carbon-calculator/
├── index.html
├── css/
│   └── styles.css
├── js/
│   └── script.js
└── img/
    └── leaf.svg
```

## Como executar localmente

```bash
git clone https://github.com/jusluz/carbon-calculator.git
cd carbon-calculator
py -m http.server 8000
# ou: npx serve .
```

Acesse: `http://localhost:8000`

## Publicar no GitHub Pages

1. Faça push do projeto para o GitHub.
2. No repositório, vá em **Settings > Pages**.
3. Em **Build and deployment**:
   - **Source**: `Deploy from a branch`
   - **Branch**: `main` (ou `master`)
   - **Folder**: `/ (root)`
4. Salve e aguarde o deploy.
5. A URL pública será exibida na mesma tela.
   - Exemplo esperado: `https://jusluz.github.io/carbon-calculator/`

## Licença

Você pode usar este projeto como base para estudos, portfólio e evolução do produto.
