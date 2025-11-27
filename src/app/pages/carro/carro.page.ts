import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, NavigationExtras } from '@angular/router';
import { InAppBrowser, InAppBrowserOptions } from '@awesome-cordova-plugins/in-app-browser/ngx';
import { ToastController } from '@ionic/angular';
import { ApiService } from 'src/app/services/api.service';

@Component({
  selector: 'app-carro',
  templateUrl: './carro.page.html',
  styleUrls: ['./carro.page.scss'],
})
export class CarroPage implements OnInit {

  carrito: any[] = [];
  private iab: InAppBrowser;
  transbank: any = {};

  constructor(private toastController: ToastController, private router: Router, private route: ActivatedRoute, private api: ApiService) {
    this.iab = new InAppBrowser();
  }

  ngOnInit() {
    this.carrito = JSON.parse(localStorage.getItem('carrito') || '[]');
  }
  
  generarTransaccion() {
    let monto = 0;
    this.carrito.forEach(e => {
      let precioProducto = (e.precio * e.cantidad);
      monto += precioProducto;
    });
    console.log('monto' + monto);

    this.api.transaccion(monto).subscribe(
      async (response: any) => {
        console.log('monto' + monto);
        if (response) {
          this.transbank= response;
          let ruta = `${this.transbank.url}?token_ws=${this.transbank.token}`;
          this.openWebpage(ruta);
        } else {
          console.log('No se encontro detalle de productos');
        }
      },
      (error) => {
        console.error('Error al obtener detalle', error);
      }
    );
  }
  
  eliminarProducto(producto: any) {
    this.carrito = this.carrito.filter(p => p.idProducto !== producto.idProducto);
    localStorage.setItem('carrito', JSON.stringify(this.carrito));
    this.mostrarToast(`${producto.nombre} eliminado del carrito 🗑️`, 'warning');
  }

  navegarPrincipal() {
    let extras: NavigationExtras = {
      replaceUrl: true
    };
    this.router.navigate(['principal'], extras);
  }

  validarPago(token: string) {
    this.api.validarTransaccion(token).subscribe(
      (resultado: any) => {
        console.log('Resultado Transbank:', resultado);

        if (resultado.status === 'AUTHORIZED') {
          let codigo = `pedido-${this.makeid(5)}`;
          this.mostrarToast('✅ Pago exitoso', 'success');
          const carrito = JSON.parse(localStorage.getItem('carrito') || '[]');
          const mesaSeleccionada = localStorage.getItem('mesa_seleccionada');

          carrito.forEach((item: any) => {
            const pedido = {
              producto: item.idProducto,
              cantidad: item.cantidad,
              mesa: mesaSeleccionada ? Number(mesaSeleccionada) : null,
              codigo: codigo,
              estado: 1,
              usuario: null
            };

            this.api.crearPedido(pedido).subscribe(
              (res: any) => console.log('Pedido creado:', res),
              (err: any) => console.error('Error al crear pedido:', err)
            );
          });
          localStorage.removeItem('carrito');

          this.router.navigate(['/comprobante'], {
            replaceUrl: true,
            state: { pago: resultado, pedidos: carrito }
          });

        } else {
          this.mostrarToast('❌ Pago rechazado', 'danger');
        }
      },
      (error) => {
        console.log('Error al validar pago:', JSON.stringify(error));
        this.mostrarToast('⚠️ Error al validar pago', 'warning');
      }
    );
  }

  makeid(length: number) {
    var result           = '';
    var characters       = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    var charactersLength = characters.length;
    for ( var i = 0; i < length; i++ ) {
        result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
}

  async mostrarToast(mensaje: string, color: string) {
    const toast = await this.toastController.create({
      message: mensaje,
      duration: 2500,
      color,
      position: 'top',
      cssClass: 'toast-centrado'
    });
    await toast.present();
  }

  openWebpage(url: string) {
    const options: InAppBrowserOptions = {
    zoom: 'no',
    location: 'no',
    hardwareback: 'yes',
    mediaPlaybackRequiresUserAction: 'no',
    shouldPauseOnSuspend: 'no',
    clearcache: 'yes',
    clearsessioncache: 'yes',
    closebuttoncaption: 'Close',
    disallowoverscroll: 'no',
    enableViewportScale: 'no',
    toolbar: 'yes',
    fullscreen: 'yes',
    presentationstyle: 'fullscreen',
    };

    const browser = this.iab.create(url, '_blank', options);
    browser.on('loadstop').subscribe(event => {

      if (event.url.includes('retorno')) {
        browser.close();
        const urlParams = new URL(event.url).searchParams;
        const token_ws = urlParams.get('token_ws');
        const tbk_token = urlParams.get('TBK_TOKEN');

        if (token_ws) {
          // Pago exitoso
          console.log('Pago exitoso, token_ws:', token_ws);
          this.validarPago(token_ws);
        } else if (tbk_token) {
          // Pago cancelado o fallido
          console.log('Pago cancelado, TBK_TOKEN:', tbk_token);
          this.mostrarToast('Pago cancelado', 'danger'); // Toast en la parte superior
        } else {
          console.log('No se detectó token de pago');
          this.mostrarToast('Error al procesar la transacción', 'warning');
        }
      }
    });
    browser.on('exit').subscribe(event => {
    });
  }

  navegarMenu() {
    let extras: NavigationExtras = {
      replaceUrl: true
    };
    this.router.navigate(['principal'], extras);
  }
  

}
