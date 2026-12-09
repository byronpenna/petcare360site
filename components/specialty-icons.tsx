import {
  IconBrain,
  IconDental,
  IconHeartbeat,
  IconLungs,
  IconRibbonHealth,
  IconScissors,
  type Icon,
} from "@tabler/icons-react";
import type { SpecialtyId } from "@/lib/clinic";

export const specialtyIcons: Record<SpecialtyId, Icon> = {
  oncologia: IconRibbonHealth,
  neurologia: IconBrain,
  cardiologia: IconHeartbeat,
  neumologia: IconLungs,
  odontologia: IconDental,
  cirugias: IconScissors,
};
