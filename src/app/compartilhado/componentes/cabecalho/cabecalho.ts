import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { BotaoTema } from '../botao-tema/botao-tema';

@Component({
  selector: 'app-cabecalho',
  imports: [RouterLink, RouterLinkActive, BotaoTema],
  templateUrl: './cabecalho.html',
})
export class Cabecalho {}
