// Publica a pasta dist/ no branch gh-pages (GitHub Pages).
import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const run = (c, cwd = 'dist') => execSync(c, { cwd, stdio: 'inherit' });
writeFileSync('dist/.nojekyll', '');
const remote = execSync('git remote get-url origin').toString().trim();
run('git init -q -b gh-pages');
run('git add -A');
run('git -c user.name="deploy" -c user.email="deploy@users.noreply.github.com" commit -q -m "Publicar site"');
run(`git push -f ${remote} gh-pages`);
