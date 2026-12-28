export default {
    data: {
        message: 'Hello World',
        subtitle: 'HUAWEI WATCH Air',
        taps: 0
    },
    onTap() {
        this.taps = this.taps + 1;
        if (this.taps % 2 === 1) {
            this.message = 'Merhaba Watch!';
        } else {
            this.message = 'Hello World';
        }
        this.subtitle = this.taps + ' kez dokundun';
    }
};
