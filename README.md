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
| R | montar / desmontar o gato mutante |
| M | mapa de setores |

Durante o jogo, **Esc** abre o menu de pausa. Nele é possível ajustar o volume,
silenciar o áudio, consultar os controles, continuar ou voltar ao título. O
mapa (**M**) divide a cidade em **Superfície**, **Subsolo** e ala **Umbrella**,
mostra quantos setores já foram mapeados e destaca rotas trancadas. Passe o
mouse sobre um setor para ver o nome e o status; setores ainda não visitados
aparecem como **?**.

Ao escolher **NOVO JOGO**, uma abertura cinematográfica apresenta a lore da
cidade com cenas animadas e legendas, sem narração falada. **Enter** avança
uma cena e **Esc** pula a abertura. O controle de Thayla só é liberado depois
do fim da introdução.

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

No **Beco do Mercado**, um gato mutante chamado **Carvão** pode ser acalmado e
usado como montaria. Depois de obtê-lo, **R** monta ou desmonta. Montado,
Thayla se move mais rápido, e **Espaço** executa um salto que atropela e fere
inimigos no caminho. O estado da montaria é salvo junto com o progresso.

## Estrutura

- `index.html`, `css/style.css`
- `js/engine.js` — canvas, entrada, utilidades
- `js/audio.js` — trilha e efeitos procedurais (WebAudio)
- `js/lore.js` — abertura, textos, documentos, diálogos e finais
- `js/rooms.js` — mapas das 13 salas, incluindo o Hospital, o Túnel M-4, o Beco
  do Mercado, o Depósito Municipal, o Arquivo Morto e a Estação de Tratamento
- `js/world.js` — arte procedural de cenários e personagens
- `js/endings.js` — cenas animadas dos três finais, em planos e com câmera
- `js/render.js` — cena, luz, chuva, partículas
- `js/ui.js` — HUD, mapa, tutorial PC, inventário, documentos, teclado, menus
- `js/game.js` — estado, combate, IA, interações e loop
- `preview-finais.html` — prévia em abas das animações de final
- `preview-quimera.html` — prévia da delegacia, da Quimera Mutante e do Soro da Quimera
- `tools/` — servidor local e teste headless (`node tools/smoke.js`)

## Prévia dos finais

Abra `preview-finais.html` no navegador (também funciona por `file://`). Cada
aba projeta a animação completa de um final, com pausa, reinício, velocidade,
loop e barra de tempo. Atalhos: **Espaço** pausa, **R** reinicia e as setas
**← →** trocam de final.

## Prévia da quimera

Abra `preview-quimera.html` no navegador (também funciona por `file://`). A
página mostra o plano geral da delegacia, a Quimera Mutante em ciclo de rugido,
garra e investida, além do detalhe ampliado da criatura. Atalhos: **Espaço**
pausa, **Z** aproxima e **R** reinicia.

## Rotas

- **Rota principal:** Rua XV → Delegacia → Praça → Beco → Esgoto → Estação de
  Tratamento → Laboratório → Terraço.
- **Atalho subterrâneo:** Hospital → Túnel M-4 → Estação. O túnel exige o rádio
  encontrado no hospital.
- **Ramos opcionais:** Arquivo Morto (delegacia), Farmácia (chave na praça) e
  Depósito Municipal (pé de cabra no beco).
- **Travas:** a farmácia exige a chave; o bueiro e o depósito exigem pé de
  cabra; a comporta do laboratório exige a bomba de purga ligada e o Cartão
  R.P.D.; o elevador do terraço exige energia e o cartão.

Caixotes marcados de suprimentos podem ser quebrados com golpes ou tiros;
recolha a munição que cair. Alguns brutes podem sofrer mutação depois de
derrotados — continue lutando. Na delegacia, a Quimera Mutante guarda o Soro da
Quimera, que aumenta a vida máxima e repõe munição.

## Dica

O Soro R-7 exige três peças: reagente A-3, núcleo da carrapato-rainha e uma
amostra de sangue S-0. A centrífuga só funciona com energia. Há três finais.
