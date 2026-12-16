# Vampiros do Oriente — Ficha de Kuei-jin (Foundry VTT v14)

Módulo independente para **Foundry Virtual Tabletop v14** que adiciona uma ficha completa para personagens **Kuei-jin** (*Vampiros do Oriente / Kindred of the East*), construída com `ActorSheetV2` e `HandlebarsApplicationMixin`.

> Os dados dos personagens são armazenados em `flags.vampiros-do-oriente.data`, permitindo utilizar a ficha sobre qualquer tipo de `Actor` no mundo sem depender de um sistema específico.

---

## Recursos principais

- **Página 1 (Ficha Principal):**
  - Cabeçalho biográfico (Personagem, Jogador, Crônica, Natureza Wa, Natureza P’o, Comportamento, Wu, Equilíbrio e Direção).
  - **Atributos** (Físicos, Sociais e Mentais) e **Habilidades** (Talentos, Perícias e Conhecimentos).
  - **Rolagens combinadas de 2 características:** clique em uma característica e depois em outra para montar a parada de dados com dificuldade, bônus, especialidade (10s dobram), penalidade de ferimentos e gasto de Força de Vontade.
  - **Darma, Hun, P’o, Chi Demoníaco, Força de Vontade e Equilíbrio Yin / Yang:** testes dedicados de P’o, Hun e estados de alma (*Alma de Fogo*, *Alma Sombria*, *Alma Ondeante*), além de alerta de desequilíbrio (`Hun >= P'o + 3`).
  - **Vitalidade:** controle de níveis de dano de *Escoriado* até *Morte Final*, com cálculo automático de penalidades.
- **Disciplinas:**
  - Árvores agrupadas exibindo apenas as disciplinas usadas na ficha, com campos editáveis de **Descrição** e **Sistema**, envio individual de poderes para o chat e suporte a **drag-and-drop** de compêndios.
- **Combate:**
  - Seleção rápida a partir do catálogo interno de armas e armaduras (ou adição por drag-and-drop / criação livre).
- **Antecedentes, Qualidades & Defeitos:**
  - Listas dinâmicas com pontuação e notas expansíveis, além de seleção de antecedentes para rolagens.
- **Página 2 (Ritos & Dharma):**
  - Ritos, Agouros Auspiciosos & Símbolos, Jornada Dármica, Desequilíbrio, Itens & Equipamentos e Biografia/Notas.

---

## Instalação

### Via Manifesto do Foundry VTT (recomendado)
*(Disponível após publicar uma Release no GitHub)*

1. No Foundry VTT, acesse **Add-on Modules** → **Install Module**.
2. Cole a URL do manifesto no campo **Manifest URL**:
   ```text
   https://github.com/SuitekiH/Vampiros-do-Oriente/releases/latest/download/module.json
   ```
3. Clique em **Install** e ative o módulo nas configurações do seu mundo (**Manage Modules**).

### Instalação manual (desenvolvimento / local)
1. Clone ou baixe este repositório para a pasta de módulos do Foundry VTT:
   `<FoundryData>/Data/modules/vampiros-do-oriente`
2. Reinicie o Foundry VTT (ou recarregue a lista de módulos) e ative **Vampiros do Oriente (Módulo Independente)** no mundo.
3. Na ficha de um `Actor`, clique no ícone de configuração da ficha (**Sheet**) no cabeçalho da janela e selecione **Ficha Kuei-jin (Vampiros do Oriente)**.

---

## Estrutura do projeto

```text
Vampiros-do-Oriente/
├── .github/
│   └── workflows/
│       └── release.yml          # Empacota o módulo e publica Releases ao criar tags v*
├── scripts/
│   ├── main.js                  # Registro da KueiJinSheet no hook init
│   ├── compendium-catalog.js    # Catálogo interno de Disciplinas, Armas e Armaduras
│   └── disciplines-catalog.js   # Definições auxiliares de Disciplinas (Corpo Divino)
├── sheets/
│   └── kuei-jin-sheet.js        # Classe KueiJinSheet (ActorSheetV2) e lógica de rolagem/UI
├── styles/
│   └── kuei-jin-sheet.css       # Estilização da ficha
├── templates/
│   └── kuei-jin-sheet.hbs       # Template Handlebars das abas da ficha
├── .gitignore
├── LICENSE
├── module.json                  # Manifesto do módulo para Foundry VTT v14
└── README.md
```

---

## Publicando uma nova versão (Release)

1. Atualize a versão em `module.json` (por exemplo, `"version": "0.12.0"`).
2. Faça commit das alterações e crie uma tag com o prefixo `v`:
   ```bash
   git tag v0.12.0
   git push origin main --tags
   ```
3. O workflow do GitHub Actions irá gerar automaticamente o arquivo `vampiros-do-oriente.zip` e publicar a Release com o `module.json` e o pacote anexados.

---

## Licença

Distribuído sob a licença [MIT](LICENSE).
