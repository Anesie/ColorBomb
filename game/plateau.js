class plateau {
    
    constructor(largeur, hauteur) {
        this.largeur = largeur;
        this.hauteur = hauteur;
        this.grille=Array.from({ length: hauteur }, () => Array(largeur).fill(0));
      }
    
  
    getCase(largeur, hauteur) {
        return largeur && hauteur;
    }

    
    estDansLaGrille(hauteur, largeur){
        if (hauteur<this.hauteur && hauteur>=0 && largeur<this.largeur && largeur>=0){
            return true;
        }
    }
    
}

module.exports = plateau;

