import { build, preview, type PreviewServer } from 'vite';

/** A server of its own builds, which a test can stop and update without disturbing the other tests. */
export class OwnServer {
  private server: PreviewServer | undefined;
  private port = 0;
  /** While true, the last files of the application cannot be loaded. */
  isBreakingOff = false;

  constructor(private readonly folder: string) {}

  get url() {
    return `http://localhost:${this.port}/Palaestra/`;
  }

  /** The title tells the versions apart. */
  async publish(title: string) {
    await build({
      logLevel: 'error',
      build: { outDir: this.folder, emptyOutDir: true },
      plugins: [
        {
          name: 'version-title',
          transformIndexHtml: (html) => html.replace('<title>Palaestra</title>', `<title>${title}</title>`),
        },
      ],
    });
  }

  async start() {
    this.server = await preview({
      logLevel: 'error',
      build: { outDir: this.folder },
      plugins: [
        {
          name: 'broken-connection',
          configurePreviewServer: ({ middlewares }) => {
            middlewares.use('/Palaestra/icons', (_request, _response, next) => {
              next(this.isBreakingOff ? new Error('The connection broke off.') : undefined);
            });
          },
        },
      ],
      preview: { port: this.port, strictPort: this.port !== 0 },
    });
    const address = this.server.httpServer.address();

    if (address === null || typeof address === 'string') {
      throw new Error('The preview server must listen on a port.');
    }

    this.port = address.port;
  }

  async stop() {
    await this.server?.close();
    this.server = undefined;
  }
}
