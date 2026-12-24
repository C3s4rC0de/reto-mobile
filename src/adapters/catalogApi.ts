import { CatalogError, LoadPage } from '../catalog/model';
const endpoint = 'https://www.cyberpuerta.mx/api-internal/hiring/catalog';

export const fetchCatalogPage: LoadPage = async ({ page, pageSize, simulate, signal }) => {
  const mode = simulate ? '&simulate=' + simulate : '';
  const url = endpoint + '?page=' + page + '&pageSize=' + pageSize + mode;
  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if (signal.aborted) throw error;
    throw new CatalogError('Network request failed', true);
  }
  if (!response.ok) throw new CatalogError('HTTP ' + response.status, response.status >= 500);
  return response.json();
};
