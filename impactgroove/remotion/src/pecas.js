// Peças do logo em logo-branco.png (o PNG branco do press kit recortado na área desenhada,
// 1052 × 449). Medidas no canal alfa: IMPACT, o pavio (a linha laranja), a estrela e GROOVE.
export const LOGO_PROP = 449 / 1052;
export const PECAS = {
  impact: 'polygon(0% 10%, 77.3% 10%, 77.3% 49.5%, 0% 49.5%)',
  pavio: 'polygon(0% 51.5%, 81.5% 51.5%, 81.5% 58%, 0% 58%)',
  estrela: 'polygon(76.4% 0%, 100% 0%, 100% 58%, 81.5% 58%, 81.5% 51.5%, 76.4% 49.5%)',
  groove: 'polygon(0% 59.5%, 100% 59.5%, 100% 100%, 0% 100%)',
};
// Onde a estrela nasce (o pé da explosão, em fração da caixa do logo) e onde o pavio termina.
export const FOCO = { x: 0.88, y: 0.54 };
export const PAVIO = { x0: 0.0095, x1: 0.84, y: 0.548 };
