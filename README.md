# Jari Open World 3D

Protótipo inicial de exploração geográfica em terceira pessoa para Vitória do Jari (AP).

## Executar
- Abra https://brenner279.github.io/Jogovtj/ ou sirva esta pasta em um servidor HTTP local.
- O protótipo abre uma visualização geográfica inicial centrada em Vitória do Jari.
- Para o cenário fotorealista, informe uma chave do Google Maps Platform no início do jogo.

## Google Photorealistic 3D Tiles
1. Crie um projeto no Google Cloud.
2. Ative a Maps Tiles API e configure faturamento e restrições da chave.
3. Informe a chave no campo do jogo. A chave fica apenas na sessão do navegador; não a grave no código nem no repositório.
4. A disponibilidade e o nível de detalhe das imagens 3D dependem da cobertura da região e das condições da API.

Documentação oficial: https://developers.google.com/maps/documentation/tile/3d-tiles

## Controles
- WASD ou setas: movimentar
- Shift: correr a pé
- V: entrar/sair do veículo
- R: retornar ao ponto inicial
- No celular: controles direcionais na tela

## Estado do protótipo
Esta primeira versão valida a cena geográfica, a integração opcional com Google Photorealistic 3D Tiles, o deslocamento básico e a alternância entre personagem e veículo. Ainda não contém colisões realistas, malha viária navegável, modelos detalhados, pedestres ou missões.
