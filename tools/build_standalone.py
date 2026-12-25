# 체험판 단일 파일 만들기: admin.html·omr.html의 모듈 스크립트를 한 파일로 묶어, 서버 없이 더블클릭으로 열리게 한다.
# 체험판은 Firebase 연결 없이(apiKey 비움) 이 컴퓨터의 브라우저에만 저장한다.
# 사용: python3 tools/build_standalone.py <사이트 폴더> <출력 폴더> <esbuild 실행 파일>
import sys, re, subprocess, shutil, pathlib, tempfile
src, out, esb = map(pathlib.Path, sys.argv[1:4])
out.mkdir(parents=True, exist_ok=True)
tmp = pathlib.Path(tempfile.mkdtemp()); shutil.copytree(src / 'js', tmp / 'js')
cfg = (tmp / 'js/config.js').read_text()
(tmp / 'js/config.js').write_text(re.sub(r"apiKey:\s*'[^']*'", "apiKey: ''", cfg))
css = (src / 'css/site.css').read_text() if (src / 'css/site.css').exists() else ''
for page in ['admin.html', 'omr.html']:
  html = (src / page).read_text()
  m = re.search(r'<script type="module">(.*?)</script>', html, re.S)
  (tmp / f'{page}.entry.js').write_text(m.group(1))
  subprocess.run([str(esb), str(tmp / f'{page}.entry.js'), '--bundle', '--format=esm', '--charset=utf8', f'--outfile={tmp}/{page}.bundle.js', '--log-level=warning'], check=True)
  js = (tmp / f'{page}.bundle.js').read_text().replace('</script', '<\\/script')
  html = html[:m.start()] + '<script type="module">\n' + js + '\n</script>' + html[m.end():]
  html = html.replace('<link rel="stylesheet" href="css/site.css">', f'<style>\n{css}\n</style>')
  (out / page).write_text(html)
print('ok', out)
