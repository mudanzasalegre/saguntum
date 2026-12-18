import sys
from playwright.sync_api import sync_playwright,expect
base=sys.argv[1].rstrip('/')+'/'
with sync_playwright() as p:
 browser=p.webkit.launch()
 for mode,path,mobile,host in [
   ('Atlas clásico plano','?vista=plano#marjal-moros/ceacv',False,'#marjal-stop-photos'),
   ('Atlas progresivo plano','?vista=plano&atlas3d=progresivo#marjal-moros/ceacv',False,'#sim-theatre-photos'),
   ('Simulador plano','?vista=plano#simulador/marjal-moros/ceacv',False,'#sim-theatre-photos'),
   ('Atlas móvil ligero','?vista=ligera#marjal-moros/ceacv',True,'main')]:
  ctx=browser.new_context(**(p.devices['iPhone 13 Mini'] if mobile else {'viewport':{'width':1360,'height':920}})); page=ctx.new_page()
  errors=[]; broken=[]; fetches=[]
  page.on('pageerror',lambda e:errors.append(str(e)));page.on('response',lambda r:broken.append((r.status,r.url)) if r.status>=400 else None);page.on('request',lambda r:fetches.append(r.url))
  page.goto(base+path,wait_until='domcontentloaded',timeout=20000)
  if mobile:
   # Explicitly stay in the lightweight renderer and switch to its image plan.
   button=page.get_by_role('button',name='Ver el plano',exact=True)
   button.click(timeout=20000)
  collection=page.locator(host+' details.visit-photo-collection')
  expect(collection).to_be_visible(timeout=20000)
  collection.locator('summary').click(); picture=collection.locator('img[src$="alqueria-patio-icv-2025.webp"]')
  expect(picture).to_have_attribute('alt','Vista cenital de la Alqueria dels Frares, con el patio entre las cubiertas y el jardín a su alrededor.')
  picture.scroll_into_view_if_needed(timeout=10000)
  page.wait_for_function("img=>img.complete&&img.naturalWidth===720&&img.naturalHeight===828",arg=picture.element_handle(),timeout=10000)
  expect(collection.get_by_role('link',name='CC BY',exact=True)).to_have_count(2)
  expect(collection.get_by_role('link',name='La Alqueria dels Frares en blanco y negro · El terme de Sagunt',exact=True)).to_be_visible()
  expect(collection.get_by_role('link',name='El frente largo de la Alqueria · marzo de 2026',exact=True)).to_have_attribute('href','https://s2.wklcdn.com/image_203/6119967/253200803/148932107.400x300.jpg')
  expect(collection.get_by_role('link',name='El acceso de la Alqueria: puerta, tejaroz y reloj de sol',exact=True)).to_be_visible(timeout=10000)
  expect(collection.get_by_role('link',name='La espadaña y su campana · inventario 2005–2012',exact=True)).to_have_attribute('href','https://campaners.com/php/campanarv.php?numer=3033')
  expect(collection.get_by_role('link',name='La pasarela del jardín del CEACV · marzo de 2026',exact=True)).to_be_visible()
  orchard=collection.locator('img[src$="alqueria-huerto-icv-2025.webp"]')
  expect(orchard).to_have_attribute('alt','Ortofoto del Huerto Histórico del CEACV, con dieciséis cuadros, caminos en retícula y un círculo en el cruce central.')
  orchard.scroll_into_view_if_needed(timeout=10000)
  page.wait_for_function("img=>img.complete&&img.naturalWidth===800&&img.naturalHeight===686",arg=orchard.element_handle(),timeout=10000)
  diagram=collection.locator('img[src$="alqueria-lectura-planta.webp"]')
  expect(diagram).to_be_visible(timeout=10000)
  diagram.scroll_into_view_if_needed(timeout=10000)
  page.wait_for_function("img=>img.complete&&img.naturalWidth===1120&&img.naturalHeight===728",arg=diagram.element_handle(),timeout=10000)
  expect(collection.get_by_role('link',name='Cocina tradicional y horno · documental de la Generalitat, 05:45',exact=True)).to_have_attribute('href','https://www.youtube.com/watch?v=1BOuKNzAPjw&t=345s')
  assert all(url.startswith(base) for url in fetches),fetches
  if mobile:
   select=page.locator('main select').first;select.select_option('era')
  elif mode.startswith('Atlas clásico'):
   page.locator('[data-landscape-focus="era"]').click()
  else:
   page.locator('#sim-stop').select_option('era')
  expect(collection.locator('img[src$="era-icv-2025.webp"]')).to_have_attribute('src','./assets/visitas/marjal/fotos/era-icv-2025.webp',timeout=10000)
  expect(collection.get_by_role('link',name='La Alqueria dels Frares en blanco y negro · El terme de Sagunt',exact=True)).to_have_count(0)
  expect(collection.get_by_role('link',name='El frente largo de la Alqueria · marzo de 2026',exact=True)).to_have_count(0)
  if mobile:select.select_option('panoramica')
  elif mode.startswith('Atlas clásico'):page.locator('[data-landscape-focus="panoramica"]').click()
  else:page.locator('#sim-stop').select_option('panoramica')
  expect(collection.locator('img[src$="mirador-panoramico-icv-2025.webp"]')).to_have_attribute('src','./assets/visitas/marjal/fotos/mirador-panoramico-icv-2025.webp',timeout=10000)
  if mobile:select.select_option('estany')
  elif mode.startswith('Atlas clásico'):page.locator('[data-landscape-focus="estany"]').click()
  else:page.locator('#sim-stop').select_option('estany')
  expect(collection.locator('img[src$="estany-icv-2025.webp"]')).to_have_attribute('src','./assets/visitas/marjal/fotos/estany-icv-2025.webp',timeout=10000)
  if not collection.evaluate('(el)=>el.open'):collection.locator('summary').click()
  expect(collection.get_by_role('link',name='Mesa de identificación de aves · octubre de 2025',exact=True)).to_be_visible(timeout=10000)
  expect(collection.get_by_role('link',name='Llegada a la Marjal por la Gola · Street View, junio de 2023',exact=True)).to_have_count(1)
  expect(collection.get_by_role('link',name='Atalaya de la séquia de Montcada · abril de 2024',exact=True)).to_have_attribute('href','https://s1.wklcdn.com/image_291/8731440/165803851/103709029.400x300.jpg')
  expect(collection.get_by_text('no un aviso actual.',exact=False)).to_be_visible(timeout=10000)
  if mobile:select.select_option('saladar')
  elif mode.startswith('Atlas clásico'):page.locator('[data-landscape-focus="saladar"]').click()
  else:page.locator('#sim-stop').select_option('saladar')
  expect(collection.locator('img[src$="vegetacion-saladar-icv-2025.webp"]')).to_have_attribute('src','./assets/visitas/marjal/fotos/vegetacion-saladar-icv-2025.webp',timeout=10000)
  if not collection.evaluate('(el)=>el.open'):collection.locator('summary').click()
  expect(collection.get_by_role('link',name='Interior del Observatori de la Mar · noviembre de 2026',exact=True)).to_be_visible(timeout=10000)
  expect(collection.get_by_role('link',name='Atalaya de la séquia de Montcada · abril de 2024',exact=True)).to_have_count(0)
  if mobile:select.select_option('fotges')
  elif mode.startswith('Atlas clásico'):page.locator('[data-landscape-focus="fotges"]').click()
  else:page.locator('#sim-stop').select_option('fotges')
  if not collection.evaluate('(el)=>el.open'):collection.locator('summary').click()
  basin=collection.locator('img[src$="fotges-cubeta-ortofotos.webp"]')
  expect(basin).to_have_attribute('alt','Cuatro ortofotos de la misma cubeta junto a les Fotges, captadas en 2018, 2021, 2024 y 2025. Dentro del mismo contorno cambian los claros, la vegetación y las manchas húmedas.')
  basin.scroll_into_view_if_needed(timeout=10000)
  page.wait_for_function("img=>img.complete&&img.naturalWidth===1100&&img.naturalHeight===1250",arg=basin.element_handle(),timeout=10000)
  expect(collection.get_by_role('link',name='Área de encharcamiento intermitente · OpenStreetMap',exact=True)).to_have_attribute('href','https://www.openstreetmap.org/relation/14371582')
  assert all(url.startswith(base) for url in fetches),fetches
  if mobile:select.select_option('ceacv')
  elif mode.startswith('Atlas clásico'):page.locator('[data-landscape-focus="ceacv"]').click()
  else:page.locator('#sim-stop').select_option('ceacv')
  expect(picture).to_have_attribute('src','./assets/visitas/marjal/fotos/alqueria-patio-icv-2025.webp',timeout=10000)
  expect(diagram).to_have_count(1)
  assert len([u for u in fetches if u.endswith('/assets/data/marjal-visit.json')])==1,fetches
  assert not errors,errors
  assert not broken,broken
  print(mode,': galería, licencia, archivo y cambio CEACV→l’Era→Mirador panorámico→l’Estany→saladar→les Fotges→CEACV OK, 0 JS/HTTP',flush=True)
  ctx.close()
 browser.close()
