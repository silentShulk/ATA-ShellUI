import { ModType } from "../bindings";

export const getCortoByTipo = (tipo: ModType) => {
  switch (tipo) {
    case "DLL": return "DLL";
    case "Textures": return "Text.";
    case "PlayerModels": return "Pl. mods";
    case "WeaponModels": return "We. mods";
    case "WorldModels": return "Wo. mods";
    case "CutsceneReplacements": return "Scenes";
    case "ReshadePreset": return "Reshade"
  }
}