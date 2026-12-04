import type { Content } from "./types";

export const de: Content = {
  zones: {
    sunlight: {
      title: "Wo das Licht wohnt",
      kicker: "Alles, was das Meer isst, beginnt hier.",
      body: "Sonnenlicht erreicht jeden Winkel dieser Schicht, und fast das gesamte Meeresleben hängt davon ab. Winzige, treibende Pflanzen, das Phytoplankton, verwandeln Licht in Nahrung, und das ganze Meer ernährt sich von ihnen, Bissen für Bissen. Im offenen Wasser gibt es kein Versteck, deshalb ziehen Fische in dichten Schwärmen. Sicherheit liegt in der Menge.",
      light: "Volle Sonne, bis auf etwa 1 % abnehmend",
      pressure: "1 bis 21 atm",
      temperature: "Warm, bis etwa 30 °C",
      fact: "Das winzige Plankton dieser Schicht erzeugt etwa die Hälfte des Sauerstoffs in unserer Atmosphäre.",
    },
    twilight: {
      title: "Das letzte Blau",
      kicker: "Ein Schimmer so schwach, dass dein Auge ihn kaum bemerken würde.",
      body: "Nur ein schwaches blaues Leuchten überlebt. Viele Tiere haben hier verspiegelte Flanken, und manche erzeugen eigenes Licht, um ihre Silhouette vor Jägern in der Tiefe zu verbergen. Jede Nacht steigen Millionen von ihnen zur Oberfläche, um zu fressen, und sinken im Morgengrauen wieder ab.",
      light: "Ein schwaches blaues Leuchten",
      pressure: "21 bis 101 atm",
      temperature: "Sinkend von etwa 20 °C auf 4 °C",
      fact: "Der nächtliche Aufstieg der Tiere aus dieser Schicht ist, nach Gewicht gemessen, die größte Tierwanderung der Erde.",
    },
    midnight: {
      title: "Überhaupt kein Sonnenlicht",
      kicker: "Das einzige Licht ist lebendiges Licht.",
      body: "Unter 1.000 Metern erreicht die Sonne nichts mehr. Das Wasser hat etwa 4 °C, und das einzige Licht stammt von den Tieren selbst, ein Leuchten namens Biolumineszenz. Quallen pulsieren sanft im Dunkeln, und Anglerfische lassen einen Köder baumeln, der dank Bakterien in seinem Inneren leuchtet.",
      light: "Keines. Nur Biolumineszenz",
      pressure: "101 bis 401 atm",
      temperature: "Etwa 4 °C",
      fact: "In einer langen Studie in der Monterey Bay vor Kalifornien erzeugten rund drei Viertel der im offenen Wasser gesehenen Tiere eigenes Licht.",
    },
    abyss: {
      title: "Die lange Dunkelheit",
      kicker: "Langsam, kalt und geduldig.",
      body: "Nahrung ist knapp, deshalb ist das Leben hier langsam und sparsam. Das meiste kommt als Meeresschnee an, ein stetiges Herabrieseln toten Planktons und Abfalls von weit oben. Gulper-Aale mit riesigen Klappmäulern und peitschenartigen Schwänzen, an deren Spitze ein schwaches Licht sitzt, warten auf alles, was vorbeikommt.",
      light: "Keines",
      pressure: "401 bis 601 atm",
      temperature: "Etwa 2 °C",
      fact: "Meeresschnee kann Wochen brauchen, um von der Oberfläche bis in diese Tiefe zu sinken.",
    },
    hadal: {
      title: "Der Grund der Welt",
      kicker: "Selbst hier lebt etwas.",
      body: "Diese Tiefen bestehen größtenteils aus Meeresgräben. Der tiefste Punkt, das Challengertief, liegt bei etwa 10.935 Metern, wo der Druck mehr als 1.000 Atmosphären beträgt. Sogar hier gibt es Leben: Scheibenbäuche wurden unterhalb von 8.000 Metern gefilmt, unter den tiefsten je aufgezeichneten Fischen.",
      light: "Keines",
      pressure: "601 bis 1.100 atm",
      temperature: "1 bis 4 °C",
      fact: "Das ist mehr als das 1.000-Fache des Drucks an der Oberfläche, und trotzdem leben dort Tiere.",
    },
  },
};
