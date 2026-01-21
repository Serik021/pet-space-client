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

export const PetMaxWeightMapper = new Map<PetTypes, number>([
  [PetTypes.Dog, 81.2],
  [PetTypes.Cat, 22.9],
  [PetTypes.Rabbit, 11.2],
  [PetTypes.Horse, 1800],
  [PetTypes.Bird, 18.7],
]);
