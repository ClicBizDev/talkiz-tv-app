<template>
  <div class="legal-page mx-auto px-4 py-8" style="max-width: 860px;">
    <div class="d-flex align-center justify-space-between mb-4">
      <v-btn variant="text" color="grey-darken-2" class="text-none px-0" @click="goBack">
        <v-icon start>mdi-arrow-left</v-icon>
        {{ isFrench ? 'Retour' : 'Back' }}
      </v-btn>

      <v-btn
        variant="tonal"
        size="small"
        color="primary"
        rounded="pill"
        class="text-none"
        @click="isFrench ? switchToEnglish() : switchToFrench()"
      >
        <v-icon start size="16">mdi-translate</v-icon>
        {{ isFrench ? 'English version' : 'Version française' }}
      </v-btn>
    </div>

    <v-card class="pa-6 pa-sm-8 rounded-xl" elevation="1" style="border: 1px solid #e2e8f0;">
      <!-- Prevalence Banner (shown only on English version) -->
      <v-alert
        v-if="!isFrench"
        type="info"
        variant="tonal"
        density="compact"
        class="mb-6 text-body-2"
      >
        <div>
          This translation is provided for informational purposes only. In case of any discrepancy in interpretation or dispute, only the French version shall prevail.
        </div>
        <div class="mt-1">
          <a
            href="?lang=fr"
            class="font-weight-bold text-primary"
            style="text-decoration: underline;"
            @click.prevent="switchToFrench"
          >
            View the official French version (Version française)
          </a>
        </div>
      </v-alert>

      <div class="d-flex align-center ga-2 mb-2">
        <v-icon color="primary">mdi-scale-balance</v-icon>
        <span class="text-overline font-weight-bold text-primary">Talkiz Video</span>
      </div>

      <!-- ======================== FRENCH VERSION ======================== -->
      <template v-if="isFrench">
        <h1 class="text-h5 text-sm-h4 font-weight-bold mb-2" style="color: #0f172a;">
          Mentions Légales
        </h1>
        <p class="text-caption text-grey-darken-1 mb-6">
          Site : <a href="https://talkiz.yt" class="text-primary">https://talkiz.yt</a> &bull; Dernière mise à jour : 01/12/2026
        </p>

        <v-divider class="mb-6" />

        <section class="legal-section mb-7">
          <h2 class="text-h6 font-weight-bold mb-3">1. Éditeur du site</h2>
          <p>
            Le site <a href="https://talkiz.yt" class="text-primary">https://talkiz.yt</a> (service <strong>Talkiz Video</strong>) est édité par :
          </p>
          <ul class="legal-list mb-0">
            <li><strong>Raison sociale :</strong> Talkiz SAS</li>
            <li><strong>Forme juridique :</strong> Société par Actions Simplifiée (SAS) au capital social de 20 000 euros</li>
            <li><strong>Siège social :</strong> 22 rue Emile Zola, 92130 Issy-les-Moulineaux, France</li>
            <li><strong>Immatriculation :</strong> RCS Nanterre 109 416 396</li>
            <li><strong>Numéro de TVA intracommunautaire :</strong> FR36109416396</li>
            <li><strong>E-mail de contact :</strong> <a href="mailto:contact@talkiz.com" class="text-primary">contact@talkiz.com</a></li>
            <li><strong>Téléphone :</strong> +33 9 52 36 00 45</li>
            <li><strong>Directeur de la publication :</strong> Frédéric Néret</li>
          </ul>
        </section>

        <section class="legal-section mb-7">
          <h2 class="text-h6 font-weight-bold mb-3">2. Hébergement</h2>

          <p class="mb-1"><strong>Hébergeur applicatif (site web et serveur) :</strong></p>
          <p>
            OVH SAS<br />
            2 rue Kellermann – 59100 Roubaix – France<br />
            Site web : <a href="https://www.ovhcloud.com" target="_blank" rel="noopener noreferrer" class="text-primary">https://www.ovhcloud.com</a> – Téléphone : 1007 (ou +33 9 72 10 10 07)
          </p>

          <p class="mb-1"><strong>Hébergement de la base de données :</strong></p>
          <p class="mb-0">
            Supabase, Inc. (infrastructure hébergée en Union européenne – France, région <code>eu-west-3</code>)<br />
            970 Toa Payoh North #07-04, Singapore 318992 – Site web : <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" class="text-primary">https://supabase.com</a>
          </p>
        </section>

        <section class="legal-section mb-7">
          <h2 class="text-h6 font-weight-bold mb-3">3. Propriété intellectuelle et non-affiliation</h2>
          <p>
            L’ensemble des éléments composant le site <a href="https://talkiz.yt" class="text-primary">https://talkiz.yt</a> (marque Talkiz, logo, interface, textes, codes sources, architecture logicielle) est la propriété exclusive de Talkiz SAS, protégé par le Code de la propriété intellectuelle. Toute reproduction ou représentation totale ou partielle sans autorisation écrite préalable est interdite.
          </p>
          <div class="legal-callout">
            <strong>Clause de non-affiliation :</strong> Talkiz Video est un service indépendant. Il n’est ni affilié, ni sponsorisé, ni approuvé par YouTube ou Google LLC. YouTube est une marque déposée de Google LLC. Les vidéos visionnées via le lecteur officiel YouTube intégré demeurent la propriété exclusive de leurs titulaires de droits respectifs.
          </div>
        </section>

        <section class="legal-section mb-7">
          <h2 class="text-h6 font-weight-bold mb-3">4. Signalement de contenu et droits d’auteur</h2>
          <p class="mb-0">
            Tout créateur de contenu, ayant droit ou tiers souhaitant signaler un contenu ou demander le blocage de l’analyse d’une URL YouTube sur le Service peut contacter l’Éditeur à l’adresse : <a href="mailto:legal@talkiz.com" class="text-primary">legal@talkiz.com</a>, en précisant l’URL YouTube concernée et les motifs de sa demande.
          </p>
        </section>

        <section class="legal-section mb-7">
          <h2 class="text-h6 font-weight-bold mb-3">5. Données personnelles et cookies</h2>
          <p class="mb-0">
            Les modalités de collecte, de traitement et de conservation des données personnelles ainsi que l’usage des cookies strictement nécessaires sont détaillés dans notre <NuxtLink to="/confidentialite?lang=fr" class="text-primary font-weight-medium">Politique de Confidentialité</NuxtLink>. Pour exercer vos droits (RGPD), vous pouvez nous écrire à <a href="mailto:privacy@talkiz.com" class="text-primary">privacy@talkiz.com</a> ou supprimer directement votre compte depuis votre espace personnel.
          </p>
        </section>

        <section class="legal-section">
          <h2 class="text-h6 font-weight-bold mb-3">6. Médiation de la consommation</h2>
          <p class="mb-0">
            Conformément aux dispositions du Code de la consommation concernant « le processus de médiation des litiges de la consommation », après nous avoir sollicités et à défaut de réponse vous satisfaisant, vous avez la possibilité de recourir gratuitement à une procédure de médiation de la consommation auprès de :<br />
            <strong>CM2C</strong><br />
            49 rue de Ponthieu<br />
            75 008 PARIS<br />
            Tel : 01 89 47 00 14<br />
            Site internet : <a href="https://www.cm2c.net/declarer-un-litige.php" target="_blank" rel="noopener noreferrer" class="text-primary">https://www.cm2c.net/declarer-un-litige.php</a><br />
            Mail : <a href="mailto:litiges@cm2c.net" class="text-primary">litiges@cm2c.net</a>
          </p>
        </section>
      </template>

      <!-- ======================== ENGLISH VERSION ======================== -->
      <template v-else>
        <h1 class="text-h5 text-sm-h4 font-weight-bold mb-2" style="color: #0f172a;">
          Legal Notice
        </h1>
        <p class="text-caption text-grey-darken-1 mb-6">
          Website: <a href="https://talkiz.yt" class="text-primary">https://talkiz.yt</a> &bull; Last updated: December 1, 2026
        </p>

        <v-divider class="mb-6" />

        <section class="legal-section mb-7">
          <h2 class="text-h6 font-weight-bold mb-3">1. Website Publisher</h2>
          <p>
            The website <a href="https://talkiz.yt" class="text-primary">https://talkiz.yt</a> (<strong>Talkiz Video</strong> service) is published by:
          </p>
          <ul class="legal-list mb-0">
            <li><strong>Company name:</strong> Talkiz SAS</li>
            <li><strong>Legal form:</strong> French Simplified Joint-Stock Company (SAS) with share capital of €20,000</li>
            <li><strong>Registered office:</strong> 22 rue Emile Zola, 92130 Issy-les-Moulineaux, France</li>
            <li><strong>Registration:</strong> Trade &amp; Companies Register (RCS) of Nanterre 109 416 396</li>
            <li><strong>EU VAT number:</strong> FR36109416396</li>
            <li><strong>Contact email:</strong> <a href="mailto:contact@talkiz.com" class="text-primary">contact@talkiz.com</a></li>
            <li><strong>Phone:</strong> +33 9 52 36 00 45</li>
            <li><strong>Publication Director:</strong> Frédéric Néret</li>
          </ul>
        </section>

        <section class="legal-section mb-7">
          <h2 class="text-h6 font-weight-bold mb-3">2. Hosting</h2>

          <p class="mb-1"><strong>Application host (website and server):</strong></p>
          <p>
            OVH SAS<br />
            2 rue Kellermann – 59100 Roubaix – France<br />
            Website: <a href="https://www.ovhcloud.com" target="_blank" rel="noopener noreferrer" class="text-primary">https://www.ovhcloud.com</a> – Phone: 1007 (or +33 9 72 10 10 07)
          </p>

          <p class="mb-1"><strong>Database hosting:</strong></p>
          <p class="mb-0">
            Supabase, Inc. (infrastructure hosted in the European Union – France, region <code>eu-west-3</code>)<br />
            970 Toa Payoh North #07-04, Singapore 318992 – Website: <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" class="text-primary">https://supabase.com</a>
          </p>
        </section>

        <section class="legal-section mb-7">
          <h2 class="text-h6 font-weight-bold mb-3">3. Intellectual Property and Non-Affiliation</h2>
          <p>
            All elements comprising the website <a href="https://talkiz.yt" class="text-primary">https://talkiz.yt</a> (Talkiz trademark, logo, interface, texts, source code, software architecture) are the exclusive property of Talkiz SAS and are protected under intellectual property law. Any total or partial reproduction or representation without prior written authorization is prohibited.
          </p>
          <div class="legal-callout">
            <strong>Non-affiliation clause:</strong> Talkiz Video is an independent service. It is not affiliated with, sponsored by, or endorsed by YouTube or Google LLC. YouTube is a registered trademark of Google LLC. Videos viewed through the embedded official YouTube player remain the exclusive property of their respective rights holders.
          </div>
        </section>

        <section class="legal-section mb-7">
          <h2 class="text-h6 font-weight-bold mb-3">4. Content Reporting and Copyright</h2>
          <p class="mb-0">
            Any content creator, rights holder, or third party wishing to report content or request the blocking of analysis of a YouTube URL on the Service may contact the Publisher at <a href="mailto:legal@talkiz.com" class="text-primary">legal@talkiz.com</a>, specifying the YouTube URL concerned and the reasons for the request.
          </p>
        </section>

        <section class="legal-section mb-7">
          <h2 class="text-h6 font-weight-bold mb-3">5. Personal Data and Cookies</h2>
          <p class="mb-0">
            Details regarding the collection, processing, and retention of personal data as well as strictly necessary cookies are set out in our <NuxtLink to="/confidentialite?lang=en" class="text-primary font-weight-medium">Privacy Policy</NuxtLink>. To exercise your GDPR rights, you may email us at <a href="mailto:privacy@talkiz.com" class="text-primary">privacy@talkiz.com</a> or delete your account directly from your personal space.
          </p>
        </section>

        <section class="legal-section">
          <h2 class="text-h6 font-weight-bold mb-3">6. Consumer Mediation</h2>
          <p class="mb-0">
            In accordance with the provisions of the French Consumer Code concerning "the mediation process for consumer disputes", after having contacted us and failing a satisfactory response, you have the option of resorting free of charge to a consumer mediation procedure with:<br />
            <strong>CM2C</strong><br />
            49 rue de Ponthieu<br />
            75 008 PARIS<br />
            Tel: 01 89 47 00 14<br />
            Website: <a href="https://www.cm2c.net/declarer-un-litige.php" target="_blank" rel="noopener noreferrer" class="text-primary">https://www.cm2c.net/declarer-un-litige.php</a><br />
            Email: <a href="mailto:litiges@cm2c.net" class="text-primary">litiges@cm2c.net</a>
          </p>
        </section>
      </template>
    </v-card>
  </div>
</template>

<script setup>
const { isFrench, switchToFrench, switchToEnglish } = useLegalLang()

useHead(() => ({
  title: isFrench.value ? 'Mentions légales — Talkiz Video' : 'Legal Notice — Talkiz Video',
}))

const router = useRouter()
const goBack = () => {
  if (typeof window !== 'undefined' && window.history.length > 1) {
    router.back()
  } else {
    navigateTo('/')
  }
}
</script>

<style scoped>
.legal-section p {
  font-size: 0.92rem;
  color: #334155;
  line-height: 1.7;
  margin-bottom: 12px;
}

.legal-section h2 {
  color: #0f172a;
}

.legal-list {
  padding-left: 1.25rem;
  font-size: 0.92rem;
  color: #334155;
  line-height: 1.65;
}

.legal-list li {
  margin-bottom: 8px;
}

.legal-callout {
  background: #f8fafc;
  border-left: 3px solid #2196F3;
  padding: 12px 16px;
  border-radius: 0 8px 8px 0;
  font-size: 0.88rem;
  color: #334155;
  line-height: 1.6;
}
</style>
