export enum PetTypes {
  Dog,
  Cat,
  Rabbit,
  SmallAndFurry,
  Horse,
  Bird,
  ScalesFinsOther,
  Barnyard,
}

export const PetTypeMapper = new Map<PetTypes, string>([
  [PetTypes.Dog, 'pet_type_dog'],
  [PetTypes.Cat, 'pet_type_cat'],
  [PetTypes.Rabbit, 'pet_type_rabbit'],
  [PetTypes.SmallAndFurry, 'pet_type_small_and_furry'],
  [PetTypes.Horse, 'pet_type_horse'],
  [PetTypes.Bird, 'pet_type_bird'],
  [PetTypes.ScalesFinsOther, 'pet_type_scales_fins_other'],
  [PetTypes.Barnyard, 'pet_type_barnyard'],
]);

export const PetMaxWeightMapper = new Map<PetTypes, number>([
  [PetTypes.Dog, 81.2],
  [PetTypes.Cat, 22.9],
  [PetTypes.Rabbit, 11.2],
  [PetTypes.SmallAndFurry, 2.5],
  [PetTypes.Horse, 1800],
  [PetTypes.Bird, 18.7],
  [PetTypes.ScalesFinsOther, 568.8],
  [PetTypes.Barnyard, 437.5],
]);
