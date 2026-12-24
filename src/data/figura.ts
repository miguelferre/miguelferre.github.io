// Página de la figura de un proyecto, en la paleta de partida. Pajaros.astro cambia la carpeta al elegir otra ave.
import pajaros from './pajaros.json';
export const figura = (id: string, lang: string, compacto = false) =>
  `/figuras3d/${pajaros.inicial}/${id}.html?lang=${lang}${compacto ? '&compacto' : ''}`;
