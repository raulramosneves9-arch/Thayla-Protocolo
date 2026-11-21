# THAYLA — Protocolo Guarannapuava

Jogo 2D de terror e investigação em HTML5 Canvas, inspirado em Resident Evil 2.
Thayla Vaz, policial civil, chega a Guarannapuava City atrás da cura para o
desastre batizado pela imprensa de **UmbrellaRaulTick** — e do homem que o causou.

## Como jogar

Abra `index.html` no navegador (Chrome, Edge ou Firefox). Não precisa instalar
nada, nem servidor: todos os scripts são clássicos e a arte é gerada em canvas.

Para desenvolvimento há um servidor local opcional:

```
node tools/serve.js
```

e abra `http://localhost:8123/`.

## Controles

| Tecla | Ação |
| --- | --- |
| WASD / setas | mover |
| mouse | mirar |
| clique | atirar |
| F | golpe de faca / pé de cabra |
| Espaço | esquiva |
| E | interagir, ler, pegar |
| Tab / I | inventário |
| Esc | pausa, informações e opções de som |
| Q | trocar arma |
| H | usar erva medicinal |
| M | ligar/desligar som |

Durante o jogo, **Esc** abre o menu de pausa. Nele é possível ajustar o volume,
silenciar o áudio, consultar os controles, continuar ou voltar ao título.

Em computadores, o menu traz a opção **TUTORIAL (PC)** e o primeiro
**NOVO JOGO** exibe um treinamento interativo de nove passos: WASD, mouse,
tiro, faca, esquiva, interação, inventário, ervas e troca de arma. Cada passo
só avança quando a ação é executada de verdade. O tutorial pode ser pulado
com **Esc** e não aparece em celulares.

Em celulares, jogue com o aparelho na horizontal. Na primeira tela, o tutorial
explica os controles: use o analógico à esquerda para mover; toque e arraste
no cenário para mirar e atirar; os botões à direita permitem interagir,
esquivar, usar a faca, abrir a bolsa e usar/trocar itens. No modo retrato, o
jogo pede que você vire o aparelho.

A área de jogo se adapta à proporção da tela para preenchê-la sem distorcer a
imagem.

O progresso é salvo na máquina de escrever da delegacia (localStorage).

## Estrutura

- `index.html`, `css/style.css`
- `js/engine.js` — canvas, entrada, utilidades
- `js/audio.js` — trilha e efeitos procedurais (WebAudio)
- `js/lore.js` — textos, documentos, diálogos e finais
- `js/rooms.js` — mapas das 9 salas, incluindo o Beco do Mercado e o Depósito Municipal
- `js/world.js` — arte procedural de cenários e personagens
- `js/render.js` — cena, luz, chuva, partículas
- `js/ui.js` — HUD, tutorial PC, inventário, documentos, teclado, menus
- `js/game.js` — estado, combate, IA, interações e loop
- `tools/` — servidor local e teste headless (`node tools/smoke.js`)

Explore as rotas laterais entre a Rua XV, a Praça e o Beco. O Depósito Municipal
fica atrás de uma porta que exige pé de cabra. Caixotes marcados de suprimentos
podem ser quebrados com golpes ou tiros; recolha a munição que cair. Alguns
brutes podem sofrer mutação depois de derrotados — continue lutando.

## Dica

O Soro R-7 exige três peças: reagente A-3, núcleo da carrapato-rainha e uma
amostra de sangue S-0. A centrífuga só funciona com energia. Há três finais.
