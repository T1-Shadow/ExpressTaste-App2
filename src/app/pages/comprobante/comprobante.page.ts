import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from 'src/app/services/api.service';

@Component({
  selector: 'app-comprobante',
  templateUrl: './comprobante.page.html',
  styleUrls: ['./comprobante.page.scss'],
})
export class ComprobantePage implements OnInit {

  pago: any;
  pedidos: any[] = [];
  total: number = 0;
  fechaHoy: string = '';

constructor(private router: Router) {}

  ngOnInit() {
    const navigation = this.router.getCurrentNavigation();
    const state = navigation?.extras.state as any;
    console.log('Datos del comprobante:', state);

    if (state) {
      this.pago = state.pago;
      this.pedidos = state.pedidos || [];

      // Calcular total de la compra
      this.total = this.pedidos.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);
      const hoy = new Date();
      const dia = String(hoy.getDate()).padStart(2, '0');
      const mes = String(hoy.getMonth() + 1).padStart(2, '0'); // Enero = 0
      const anio = hoy.getFullYear();
      this.fechaHoy = `${dia}/${mes}/${anio}`;
    } else {
      // Si no hay datos, regresar al inicio
      this.router.navigate(['/principal'], { replaceUrl: true });
    }
  }

  navegarPrincipal() {
    this.router.navigate(['/principal'], { replaceUrl: true });
  }
}
  



