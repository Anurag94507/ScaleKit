import model from './intent-model.json';

// This model was trained offline on curated, non-personal example questions.
// It is a small neural intent router, not a generative model or Gemini fine-tune.
export function neuralIntent(text: string): { intent: string; confidence: number } | null {
  const clean = ' ' + text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu, ' ').trim() + ' ';
  const chars = Array.from(clean);
  const input = Array<number>(model.dimension).fill(0);
  for (const n of [2, 3, 4]) {
    for (let i=0; i<=chars.length-n; i++) {
      let h=2166136261;
      for (let j=0;j<n;j++) h=Math.imul(h ^ chars[i+j].codePointAt(0)!,16777619)>>>0;
      input[h%model.dimension]++;
    }
  }
  const norm = Math.max(1, Math.sqrt(input.reduce((s,x)=>s+x*x,0)));
  let activations=input.map(x=>x/norm);
  for (let layer=0; layer<model.weights.length; layer++) {
    const next=model.biases[layer].slice();
    for (let i=0;i<activations.length;i++) for (let j=0;j<next.length;j++) next[j]+=activations[i]*model.weights[layer][i][j];
    activations=layer===model.weights.length-1?next:next.map(x=>Math.max(0,x));
  }
  const top=Math.max(...activations);
  const exp=activations.map(x=>Math.exp(x-top)); const denom=exp.reduce((a,b)=>a+b,0);
  const order=exp.map((v,i)=>({i,p:v/denom})).sort((a,b)=>b.p-a.p);
  // Abstain aggressively: a weak classifier must not invent a service.
  if (order[0].p<0.85 || order[0].p-order[1].p<0.30 || model.labels[order[0].i]==='unknown') return null;
  return { intent:model.labels[order[0].i],confidence:order[0].p };
}
