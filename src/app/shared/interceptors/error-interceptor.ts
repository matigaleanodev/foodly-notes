import { HttpContextToken, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { ToastrService } from '@shared/services/toastr/toastr.service';
import { TranslateService } from '@shared/translate/translate.service';
import { catchError, throwError, TimeoutError } from 'rxjs';

/** La página que lo activa muestra su propio estado de error: no se agrega un toast. */
export const SKIP_ERROR_TOAST = new HttpContextToken<boolean>(() => false);

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const _toastr = inject(ToastrService);
  const _translator = inject(TranslateService);
  const notify = (message: string) => {
    if (!req.context.get(SKIP_ERROR_TOAST)) _toastr.danger(message);
  };

  return next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof TimeoutError) {
        console.table({
          type: 'TimeoutError',
          url: req.url,
        });

        notify(_translator.translate('xErrorTimeout'));
        return throwError(() => error);
      }

      if (error instanceof HttpErrorResponse) {
        console.table({
          type: 'HttpErrorResponse',
          status: error.status,
          url: error.url,
          error: error.error,
        });

        if (error.error instanceof ProgressEvent) {
          notify(_translator.translate('xErrorConexion'));
          return throwError(() => error);
        }

        const key = error.status === 429
          ? 'xErrorRateLimit'
          : error.status === 503
            ? 'xErrorServiceBusy'
            : 'xErrorDesconocido';
        notify(_translator.translate(key));
        return throwError(() => error);
      }

      console.table({
        type: 'UnknownError',
        error,
      });

      notify(_translator.translate('xErrorDesconocido'));
      return throwError(() => error);
    }),
  );
};
