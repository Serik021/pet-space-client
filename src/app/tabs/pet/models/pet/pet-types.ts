import { PetGender } from '@tabs/pet/models/pet/pet.model';

export enum PetTypes {
  Dog,
  Cat,
  Rabbit,
  GuineaPig,
  Hamster,
  Rat,
  Bird,
  Turtle,
  Lizard,
  Snake,
  Fish,
  Hedgehog,
  Chinchilla,
  MiniPig,
  Horse,
  Spider,
  Raccoon,
  Snail,
}

export interface PetTypeOption {
  label: string;
  icon: string;
}

export const PetTypeMapper = new Map<PetTypes, PetTypeOption>([
  [PetTypes.Dog, { label: 'pet_type_dog', icon: 'assets/icons/pet-type/dog.svg' }],
  [PetTypes.Cat, { label: 'pet_type_cat', icon: 'assets/icons/pet-type/cat.svg' }],
  [PetTypes.Rabbit, { label: 'pet_type_rabbit', icon: 'assets/icons/pet-type/rabbit.svg' }],
  [PetTypes.GuineaPig, { label: 'pet_type_guinea_pig', icon: 'assets/icons/pet-type/guinea-pig.svg' }],
  [PetTypes.Hamster, { label: 'pet_type_hamster', icon: 'assets/icons/pet-type/hamster.svg' }],
  [PetTypes.Rat, { label: 'pet_type_rat', icon: 'assets/icons/pet-type/rat.svg' }],
  [PetTypes.Bird, { label: 'pet_type_bird', icon: 'assets/icons/pet-type/bird.svg' }],
  [PetTypes.Turtle, { label: 'pet_type_turtle', icon: 'assets/icons/pet-type/turtle.svg' }],
  [PetTypes.Lizard, { label: 'pet_type_lizard', icon: 'assets/icons/pet-type/lizard.svg' }],
  [PetTypes.Snake, { label: 'pet_type_snake', icon: 'assets/icons/pet-type/snake.svg' }],
  [PetTypes.Fish, { label: 'pet_type_fish', icon: 'assets/icons/pet-type/fish.svg' }],
  [PetTypes.Hedgehog, { label: 'pet_type_hedgehog', icon: 'assets/icons/pet-type/hedgehog.svg' }],
  [PetTypes.Chinchilla, { label: 'pet_type_chinchilla', icon: 'assets/icons/pet-type/chinchilla.svg' }],
  [PetTypes.MiniPig, { label: 'pet_type_mini_pig', icon: 'assets/icons/pet-type/mini-pig.svg' }],
  [PetTypes.Horse, { label: 'pet_type_horse', icon: 'assets/icons/pet-type/horse.svg' }],
  [PetTypes.Spider, { label: 'pet_type_spider', icon: 'assets/icons/pet-type/spider.svg' }],
  [PetTypes.Raccoon, { label: 'pet_type_raccoon', icon: 'assets/icons/pet-type/raccoon.svg' }],
  [PetTypes.Snail, { label: 'pet_type_snail', icon: 'assets/icons/pet-type/snail.svg' }],
]);

export const PetGenderMapper = new Map<PetGender, string>([
  ['Male', 'pet_gender_male'],
  ['Female', 'pet_gender_female'],
  ['Unknown', 'pet_gender_unknown'],
]);

export const PetWeightMapper = new Map<PetTypes, { maxWeight: number; step: number }>([
  [PetTypes.Dog, { maxWeight: 82, step: 0.5 }],
  [PetTypes.Cat, { maxWeight: 12, step: 0.1 }],
  [PetTypes.Rabbit, { maxWeight: 8, step: 0.1 }],
  [PetTypes.GuineaPig, { maxWeight: 2, step: 0.05 }],
  [PetTypes.Hamster, { maxWeight: 0.5, step: 0.01 }],
  [PetTypes.Rat, { maxWeight: 1.5, step: 0.05 }],
  [PetTypes.Bird, { maxWeight: 5, step: 0.05 }],
  [PetTypes.Turtle, { maxWeight: 15, step: 0.1 }],
  [PetTypes.Lizard, { maxWeight: 10, step: 0.1 }],
  [PetTypes.Snake, { maxWeight: 25, step: 0.1 }],
  [PetTypes.Fish, { maxWeight: 5, step: 0.01 }],
  [PetTypes.Hedgehog, { maxWeight: 2, step: 0.05 }],
  [PetTypes.Chinchilla, { maxWeight: 1.5, step: 0.05 }],
  [PetTypes.MiniPig, { maxWeight: 70, step: 0.5 }],
  [PetTypes.Horse, { maxWeight: 800, step: 5 }],
  [PetTypes.Spider, { maxWeight: 0.2, step: 0.01 }],
  [PetTypes.Raccoon, { maxWeight: 25, step: 0.5 }],
  [PetTypes.Snail, { maxWeight: 0.1, step: 0.01 }],
]);
