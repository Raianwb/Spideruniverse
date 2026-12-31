# Atribuição dos modelos 3D

## Personagem principal da cena
**Miles Morales Across The Spider Verse**  
Autor: **CVRxEarth**  
Fonte: https://sketchfab.com/3d-models/miles-morales-across-the-spider-verse-e07f49a8eb2e45adb0946d8c243a17ad  
Licença declarada nos metadados do GLB: **Creative Commons Attribution 4.0 International (CC BY 4.0)**  
Texto da licença: https://creativecommons.org/licenses/by/4.0/

O arquivo GLB do personagem principal foi fornecido pelo usuário. O pipeline Spideruniverse combina as malhas do modelo e remapeia os nomes do esqueleto Mixamo para os nomes de juntas usados pelo controlador procedural do jogo.

## Personagens do seletor Spider-Verse

| Personagem | Autor do modelo | Fonte original | Licença indicada na fonte |
|---|---|---|---|
| Spider-Gwen | GekWyd | https://sketchfab.com/3d-models/rigged-spider-gwen-e4eed2c10e7d4a3ab511b50a870f5fec | CC BY |
| Miles Morales | CVRxEarth | https://sketchfab.com/3d-models/miles-morales-across-the-spider-verse-e07f49a8eb2e45adb0946d8c243a17ad | CC BY 4.0 nos metadados do GLB |
| Spider-Man 2099 | CVRxEarth | https://sketchfab.com/3d-models/miguel-ohara-spider-man-across-the-spider-verse-ea60ca0885574fa8a6d85046dd884a60 | CC BY |
| Spider-Punk | CVRxEarth | https://sketchfab.com/3d-models/spider-punk-from-across-the-spider-verse-31b9e56833d34121a9a0012985c6bc09 | CC BY |
| Spider-Man Noir | sentientshoebox | https://sketchfab.com/3d-models/spider-man-noir-cac447ee44e9464e971c297f69334bcc | CC BY |
| Spider-Man | 1FENIL | https://sketchfab.com/3d-models/spiderman-476522e7076c4763a7e3ca4731e0add9 | CC BY 4.0 nos metadados do GLB |
| Spider-Woman | vsevideovalera (perfil Sketchfab: White3d) | https://sketchfab.com/3d-models/spider-woman-rigged-4bc51e14eea449c0bb3204256405c995 | CC BY 4.0 nos metadados do GLB |

Os créditos são apresentados também no seletor de personagens. Os GLBs já presentes no repositório são Miles Morales, Spider-Man e Spider-Woman. Os quatro GLBs adicionais são obtidos pelo fluxo de build usando o segredo privado `SKETCHFAB_ACCESS_TOKEN`; o segredo não é incluído no repositório nem no APK.

O packer remove animações que não são usadas pelo jogo e valida malha esquelética, pesos e juntas do rig Spideruniverse antes de incluir cada personagem no pacote offline. O arquivo Noir requer a mesma validação técnica após o download; ele não será anunciado como jogável se não cumprir o rig exigido.
