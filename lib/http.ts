import axios, { AxiosError } from 'axios';

import { Env } from './env';

export const cosmosHttp = axios.create({
  baseURL: 'https://api.cosmos.bluesoft.com.br',
  headers: { 'X-Cosmos-Token': Env.COSMOS_TOKEN },
  timeout: 10_000,
});

cosmosHttp.interceptors.response.use(
  (res) => res,
  (err: AxiosError) => {
    const status = err.response?.status;
    if (status === 404) return Promise.reject(new Error('Produto não encontrado'));
    if (status === 401) return Promise.reject(new Error('Token da API inválido'));
    return Promise.reject(new Error(`Erro de rede (${status ?? 'sem conexão'})`));
  },
);
