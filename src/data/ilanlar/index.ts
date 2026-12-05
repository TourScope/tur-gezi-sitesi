// Gerçek tur verisinin tek giriş noktası. Sahibi: Veri ekibi.
//   import { ilanlar, acentalar, duraklar } from "@/data/ilanlar";
import type { TurIlani } from "@/lib/tipler/tur-ilani";
import { doguEkspresiIlanlari } from "./dogu-ekspresi";
import { gapIlanlari } from "./gap";
import { kapadokyaIlanlari } from "./kapadokya";
import { karadenizIlanlari } from "./karadeniz";

export { acentalar } from "./acentalar";
export { duraklar, type DurakAnahtari } from "./duraklar";

export const ilanlar: TurIlani[] = [...kapadokyaIlanlari, ...doguEkspresiIlanlari, ...gapIlanlari, ...karadenizIlanlari];
