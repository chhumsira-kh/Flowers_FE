<template>
  <section class="relative isolate overflow-hidden rounded-[28px] bg-[#dce5cd] px-6 py-7 sm:px-10 sm:py-10">
    <img src="https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1500&q=85" alt="" class="absolute inset-0 -z-20 h-full w-full object-cover object-center" />
    <div class="absolute inset-0 -z-10 bg-gradient-to-r from-[#e7eddb]/95 via-[#e7eddb]/85 to-[#e7eddb]/15"></div>
    <div class="max-w-[440px]">
      <span class="inline-flex rounded-full bg-white/75 px-3 py-1 text-[10px] font-bold uppercase tracking-[.18em] text-flora-dark">Fresh blooms, happy moments</span>
      <h2 class="serif mt-4 text-3xl font-semibold leading-tight text-[#34452b] sm:text-[42px]">A little joy, <br />delivered in flowers.</h2>
      <p class="mt-3 max-w-[300px] text-sm leading-6 text-[#58654d]">Make every day feel special with thoughtfully arranged blooms.</p>
      <RouterLink to="/#trending" class="mt-5 inline-flex rounded-full bg-flora-dark px-6 py-3 text-xs font-semibold text-white transition hover:bg-flora-green">Explore collection</RouterLink>
    </div>
  </section>
</template>