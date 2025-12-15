import { Container, Text } from "pixi.js"


export default class Notifier {
    container = new Container();
    labels: Text[] = [];

    constructor() {
        this.container.position.set(5, 5);
    }

    update() {
        this.labels = this.labels.filter(label => {
            if (Date.now() > (label as any)._createdAt + 5000) {
                label.destroy();
                return false;
            }

            return true;
        });
    }

    notify(message: string) {
        const label = new Text({
            text: message,
            style: {
                fontSize: 8,
                fill: "white",
            },
            resolution: 3
        });

        (label as any)._createdAt = Date.now();

        label.y = this.labels.length * 20;

        this.container.addChild(label);
        this.labels.push(label);
    }

    clear() {
        this.labels = this.labels.filter(label => {
            label.destroy();
            return false;
        })
    }
}