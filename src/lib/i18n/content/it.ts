import type { Content } from "./types";

export const it: Content = {
  zones: {
    sunlight: {
      title: "Dove vive la luce",
      kicker: "Tutto ciò che l'oceano mangia comincia qui.",
      body: "La luce del sole raggiunge ogni angolo di questo strato, e quasi tutta la vita marina ne dipende. Minuscole piante alla deriva, il fitoplancton, trasformano la luce in cibo, e l'intero oceano se ne nutre, un boccone alla volta. In mare aperto non ci sono nascondigli, così i pesci si muovono in banchi compatti. La sicurezza sta nel numero.",
      light: "Sole pieno, fino a circa l'1%",
      pressure: "da 1 a 21 atm",
      temperature: "Caldo, fino a circa 30 °C",
      fact: "Il minuscolo plancton di questo strato produce circa la metà dell'ossigeno della nostra atmosfera.",
    },
    twilight: {
      title: "L'ultimo azzurro",
      kicker: "Un bagliore così debole che i tuoi occhi quasi non lo noterebbero.",
      body: "Sopravvive solo un debole bagliore azzurro. Molti animali qui hanno i fianchi a specchio, e alcuni producono luce propria per nascondere la loro sagoma ai cacciatori sottostanti. Ogni notte milioni di loro salgono verso la superficie per nutrirsi e riaffondano all'alba.",
      light: "Un debole bagliore azzurro",
      pressure: "da 21 a 101 atm",
      temperature: "In calo da circa 20 °C a 4 °C",
      fact: "La risalita notturna degli animali di questo strato è la più grande migrazione animale della Terra, misurata in peso.",
    },
    midnight: {
      title: "Nessuna luce solare",
      kicker: "L'unica luce è luce vivente.",
      body: "Sotto i 1.000 metri il sole non arriva mai. L'acqua resta intorno ai 4 °C, e l'unica luce viene dagli animali stessi, un bagliore chiamato bioluminescenza. Le meduse pulsano dolcemente nel buio, e le rane pescatrici dondolano un'esca che brilla grazie ai batteri che vivono al suo interno.",
      light: "Nessuna. Solo bioluminescenza",
      pressure: "da 101 a 401 atm",
      temperature: "Circa 4 °C",
      fact: "In un lungo studio nella baia di Monterey, in California, circa tre quarti degli animali osservati in mare aperto producevano luce propria.",
    },
    abyss: {
      title: "Il lungo buio",
      kicker: "Lento, freddo e paziente.",
      body: "Il cibo è scarso, quindi la vita qui è lenta ed efficiente. Gran parte arriva sotto forma di neve marina, un flusso costante di plancton morto e detriti da molto più in alto. Le anguille pellicano, con enormi bocche a cerniera e code simili a fruste con la punta debolmente luminosa, aspettano tutto ciò che passa.",
      light: "Nessuna",
      pressure: "da 401 a 601 atm",
      temperature: "Circa 2 °C",
      fact: "La neve marina può impiegare settimane per scendere dalla superficie fino a questa profondità.",
    },
    hadal: {
      title: "Il fondo del mondo",
      kicker: "Anche qui, qualcosa è vivo.",
      body: "Queste profondità sono per lo più fosse oceaniche. Il punto più profondo, il Challenger Deep, si trova vicino a 10.935 metri, dove la pressione supera le 1.000 atmosfere. Anche qui c'è vita: i pesci lumaca sono stati filmati oltre gli 8.000 metri, tra i pesci più profondi mai registrati.",
      light: "Nessuna",
      pressure: "da 601 a 1.100 atm",
      temperature: "da 1 a 4 °C",
      fact: "È più di 1.000 volte la pressione in superficie, eppure ci vivono degli animali.",
    },
  },
};
