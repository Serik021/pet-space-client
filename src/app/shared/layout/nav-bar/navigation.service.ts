import { Injectable, signal } from '@angular/core';

interface Tab {
  id: string;
  link: string;
  icon: string;
  iconFilled: string;
  title: string;
}

@Injectable({ providedIn: 'root' })
export class NavigationService {
  public readonly tabs = signal<Tab[]>([
    {
      id: 'pet',
      link: '/pet',
      icon: 'assets/icons/nav-paw.svg',
      iconFilled: 'assets/icons/nav-paw-filled.svg',
      title: 'tab_pet_title',
    },
    {
      id: 'map',
      link: '/map',
      icon: 'assets/icons/nav-map.svg',
      iconFilled: 'assets/icons/nav-map-filled.svg',
      title: 'tab_map_title',
    },
    {
      id: 'home',
      link: '/home',
      icon: 'assets/icons/nav-home.svg',
      iconFilled: 'assets/icons/nav-home-filled.svg',
      title: 'tab_home_title',
    },
    {
      id: 'chat',
      link: '/chat',
      icon: 'assets/icons/nav-chat.svg',
      iconFilled: 'assets/icons/nav-chat-filled.svg',
      title: 'tab_chat_title',
    },
    {
      id: 'account',
      link: '/account',
      icon: 'assets/icons/nav-profile.svg',
      iconFilled: 'assets/icons/nav-profile-filled.svg',
      title: 'tab_account_title',
    },
  ]);

  public activeIndex = signal(0);
}
