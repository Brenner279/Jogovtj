# Jari Open World 3D

Protótipo de exploração em terceira pessoa centrado em Vitória do Jari (AP), com mapa vetorial gratuito.

## Tecnologia de mapas
- **MapLibre GL JS** para renderização WebGL do mapa.
- **OpenFreeMap** como provedor público de estilos e tiles vetoriais.
- Dados cartográficos derivados do **OpenStreetMap**.
- Camada de extrusão de edifícios em 3D quando houver geometrias e alturas disponíveis nos dados.

O mapa público do OpenFreeMap não exige chave de API nem cadastro. É um serviço comunitário fornecido em regime de melhor esforço; para um produto com tráfego elevado ou disponibilidade contratual, considere hospedar seus próprios tiles ou contratar um provedor.

## Executar
- Abra https://brenner279.github.io/Jogovtj/ ou sirva esta pasta por HTTP.
- É necessária conexão com a internet para carregar o estilo e os tiles públicos.
- Não é necessário informar chave Google ou qualquer outra chave.

## Controles
- WASD ou setas: movimentar
- Shift: correr a pé
- V: entrar/sair do veículo
- R: retornar ao ponto inicial
- No celular: controles direcionais na tela
- Mouse/toque: navegar no mapa quando não estiver usando os controles de movimento

## Atribuição e dados
Mapa e dados: © OpenStreetMap contributors. Tiles e estilos: OpenFreeMap. Consulte os termos e recomendações de uso:
- https://openfreemap.org/
- https://www.openstreetmap.org/copyright

## Limitações atuais
Esta é uma migração da camada cartográfica, não um jogo completo. Os prédios 3D dependem da cobertura e dos atributos existentes no OpenStreetMap; edifícios sem geometria ou altura cadastrada podem não aparecer ou ter altura aproximada. O cenário não é fotogrametria. Personagem e veículo ainda são marcadores provisórios; colisões, modelos 3D animados, física veicular, pedestres, missões e navegação viária ainda precisam ser implementados.
