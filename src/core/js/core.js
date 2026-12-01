var config  =  require('../../../framway.config.js');
for (var i in config.components) {
  if (config.components[i].split('/').length > 1) {
      config.components[i] = config.components[i].substr(config.components[i].lastIndexOf('/')+1).replace('.git','').replace('framway-component-','');
  }
}
for (var i in config.themes) {
  if (config.themes[i].split('/').length > 1) {
      config.themes[i] = config.themes[i].substr(config.themes[i].lastIndexOf('/')+1).replace('.git','').replace('framway-theme-','');
  }
}

class Framway {
	constructor(){
			let framway = this;
			framway.debug = config.debug?config.debug:false;
			framway.version = require('../../../package.json').version;
			for(var key in config)
			  framway[key] = config[key];
		  framway.components_active = {};
			
			return framway;
	}

	init(){
		let framway = this;
		require('./pipeline.js');

		// load components
		for(var component_selector of framway.components){
			// init elements in dom
			let component_className = utils.strToPascalCase(component_selector);
			if (typeof framway[component_className] == 'function') {
				document.querySelectorAll('.'+component_selector).forEach((el)=>{
					new framway[component_className](el)
				})
			}
		}

		framway.convertCssClassesToCustomProperties();
	}
}

Framway.prototype.utils = global.utils = require('./utils.js');
Framway.prototype.Component = require('./component.js');

/**
 * convert specific css classes on dom elements to related custom properties 
 * css class pattern: cssvar--[propertyName]--[propertyValue]
 */
Framway.prototype.convertCssClassesToCustomProperties = function(){
  document.querySelectorAll('[class*=cssvar--]').forEach((el)=>{
    for(var m of el.classList.value.match(/cssvar\S+/gm)){
      let prop = m.replace('cssvar--','').split('--');
      el.style.setProperty('--'+prop[0], prop[1]);
    }
  })
}

if(navigator.userAgent.indexOf('AppleWebKit') != -1)
  document.querySelector('html').classList.add('webkit');

global.viewport = utils.getDimensions();
window.addEventListener("resize", function(){
  viewport = utils.getDimensions();
  utils.adjustTooltips(); // todo: move this to futur component
});

/*
Close button events
 */
document.addEventListener('click',(e)=>{
    if (e.target.classList.contains('close')) {
    	if (e.target.parentNode.nodeName == 'DIALOG')
    		e.target.parentNode.close();
    }
});

module.exports = new Framway();
