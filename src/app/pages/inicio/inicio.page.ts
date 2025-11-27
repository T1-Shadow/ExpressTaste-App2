import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Platform } from '@ionic/angular';
import { ScreenOrientation } from '@awesome-cordova-plugins/screen-orientation/ngx';
import { ApiService } from 'src/app/services/api.service';

@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.page.html',
  styleUrls: ['./inicio.page.scss'],
})
export class InicioPage implements OnInit {

  restaurante: any[] = [];
  codigo: string = "";

  constructor(
    private router: Router,
    private platform: Platform,
    private screenOrientation: ScreenOrientation,
    private api : ApiService
  ) {
    this.platform.ready().then(() => {
      this.screenOrientation.lock(this.screenOrientation.ORIENTATIONS.LANDSCAPE);
    });
  }

  ngOnInit() {
    this.platform.resize.subscribe(() => {
      if (this.platform.isLandscape()) {
        this.screenOrientation.lock(this.screenOrientation.ORIENTATIONS.LANDSCAPE);
      }
    });
  }

  navegarInvitado(idRestaurante: number, idMesa: number) {
    const data = JSON.stringify({
      restaurante: idRestaurante,
      mesa: idMesa
    });

    this.router.navigate(['principal'], { queryParams: { data } });
  }

  navegarMesas() {
    this.router.navigate(['mesas']);
  }

  validarRestaurante(id_restaurante: string) {
    console.log(id_restaurante)
    this.api.restaurante().subscribe(
      async (response: any[]) => {
        console.log('Respuesta de la API:', response);
        if (response && response.length > 0) {
          this.restaurante = response.filter((restaurante: any) => {
            console.log('Filtrando Restaurante:', restaurante);
            return restaurante.id.toString() === id_restaurante;
          });
          localStorage.setItem('id_restaurante', this.restaurante[0].id);
          console.log('Restaurante filtradas:', this.restaurante[0].id);
          this.navegarMesas();
        } else {
          console.log('No se encontraron categorías en la respuesta');
        }
      },
      (error) => {
        console.error('Error al obtener categorías:', error);
      }
    );
  }
}
